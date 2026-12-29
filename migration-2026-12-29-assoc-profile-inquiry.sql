-- =========================================================
-- 인문고전독서지도사협회 — 2026-12-29 정회원 프로필 항목 개편 + 수업 문의
-- Supabase 프로젝트: lijwolhwjbbsokodzrzm (인문고전 북클럽과 같은 프로젝트)
--
-- 1) assoc_members 에 객관식 프로필 컬럼 추가 (기존 행·role_title·programs 값은 건드리지 않음)
--    levels   text[]  수업 대상: elem(초등) / mid(중등) / high(고등)
--    modes    text[]  수업 방식: online(온라인) / offline(오프라인)
--    roles    text[]  역할·자격: leader(테이블리더) / study(연구모임 참여)
--    cohort   int     리딩존 수료 기수 (1~99, 미입력 null)
--    recruit  text    모집 상태: '' | open(수업 모집 중) | closed(마감) | wait(대기 문의)
-- 2) assoc_public_members / assoc_signup / assoc_update_profile / _assoc_member_json
--    교체 — 새 컬럼 포함, 한 줄 소개(intro) 60자 제한.
--    * assoc_update_profile 은 role_title·programs 컬럼을 건드리지 않는다(예전 값 보존).
--    * assoc_signup 은 role_title·programs 를 빈 값으로 둔다.
-- 3) assoc_inquiries 테이블 + RPC 3개 (수업 문의)
--    assoc_inquiry_submit  — 승인된 정회원(member_id) 대상으로만 저장 (학부모, 로그인 불필요)
--    assoc_inquiries_mine  — 로그인한 선생님 본인에게 온 문의만 / 관리자는 전체
--    assoc_inquiry_mark    — 문의 처리 상태 new ↔ done (본인 또는 관리자만)
--    RLS 켜고 anon/authenticated 직접 SELECT·INSERT 권한 회수 (security definer RPC 만 노출)
-- =========================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- 1. assoc_members 컬럼 추가 ----------
alter table public.assoc_members
  add column if not exists levels  text[] not null default '{}'::text[],
  add column if not exists modes   text[] not null default '{}'::text[],
  add column if not exists roles   text[] not null default '{}'::text[],
  add column if not exists cohort  int,
  add column if not exists recruit text not null default '';

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'assoc_members_recruit_chk') then
    alter table public.assoc_members
      add constraint assoc_members_recruit_chk
      check (recruit in ('', 'open', 'closed', 'wait'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'assoc_members_cohort_chk') then
    alter table public.assoc_members
      add constraint assoc_members_cohort_chk
      check (cohort is null or (cohort between 1 and 99));
  end if;
end $$;

-- ---------- 2. 내부 도우미 ----------
-- 값 배열이 허용 목록 안에 있는지 (빈 배열·null 은 허용)
create or replace function public._assoc_subset_ok(p_arr text[], p_allowed text[])
returns boolean
language sql
immutable
as $$
  select coalesce(bool_and(x = any(p_allowed)), true)
    from unnest(coalesce(p_arr, '{}'::text[])) as x;
$$;

-- 허용 목록 기준으로 중복 제거·정렬(tag 순서 고정)
create or replace function public._assoc_clean_arr(p_arr text[], p_allowed text[])
returns text[]
language sql
immutable
as $$
  select coalesce(array_agg(a.v order by a.ord), '{}'::text[])
    from unnest(p_allowed) with ordinality as a(v, ord)
   where a.v = any(coalesce(p_arr, '{}'::text[]));
$$;

-- 회원 1명 → 공개 json (pin_hash·token 제외)
create or replace function public._assoc_member_json(m public.assoc_members)
returns jsonb
language sql
immutable
as $$
  select jsonb_build_object(
    'id',          m.id,
    'name',        m.name,
    'region_code', m.region_code,
    'city',        m.city,
    'role_title',  m.role_title,
    'intro',       m.intro,
    'programs',    m.programs,
    'levels',      m.levels,
    'modes',       m.modes,
    'roles',       m.roles,
    'cohort',      m.cohort,
    'recruit',     m.recruit,
    'link_url',    m.link_url,
    'status',      m.status,
    'is_admin',    m.is_admin,
    'created_at',  m.created_at,
    'updated_at',  m.updated_at
  );
$$;

revoke all on function public._assoc_subset_ok(text[], text[]) from public, anon, authenticated;
revoke all on function public._assoc_clean_arr(text[], text[]) from public, anon, authenticated;

-- ---------- 3. 공개: 승인된 회원만 ----------
drop function if exists public.assoc_public_members();
create function public.assoc_public_members()
returns table (
  id          uuid,
  name        text,
  region_code text,
  city        text,
  role_title  text,
  intro       text,
  programs    text,
  levels      text[],
  modes       text[],
  roles       text[],
  cohort      int,
  recruit     text,
  link_url    text
)
language sql
stable
security definer
set search_path = public
as $$
  select m.id, m.name, m.region_code, m.city, m.role_title, m.intro, m.programs,
         m.levels, m.modes, m.roles, m.cohort, m.recruit, m.link_url
    from public.assoc_members m
   where m.status = 'approved'
   order by m.created_at asc;
$$;

revoke all on function public.assoc_public_members() from public;
grant execute on function public.assoc_public_members() to anon, authenticated;

-- ---------- 4. 가입 신청 ----------
drop function if exists public.assoc_signup(text, text, text, text, text, text, text, text);
create function public.assoc_signup(
  p_name        text,
  p_region_code text,
  p_city        text,
  p_intro       text,
  p_link_url    text,
  p_levels      text[],
  p_modes       text[],
  p_roles       text[],
  p_cohort      int,
  p_recruit     text,
  p_pin         text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name    text := btrim(coalesce(p_name, ''));
  v_intro   text := btrim(coalesce(p_intro, ''));
  v_recruit text := coalesce(p_recruit, '');
  v_id      uuid;
begin
  if length(v_name) < 2 then
    return jsonb_build_object('ok', false, 'error', 'name_short');
  end if;
  if not public._assoc_region_ok(p_region_code) then
    return jsonb_build_object('ok', false, 'error', 'region');
  end if;
  if length(coalesce(p_pin, '')) < 4 then
    return jsonb_build_object('ok', false, 'error', 'pin_short');
  end if;
  if length(v_intro) > 60 then
    return jsonb_build_object('ok', false, 'error', 'intro_long');
  end if;
  if not public._assoc_subset_ok(p_levels, array['elem', 'mid', 'high']) then
    return jsonb_build_object('ok', false, 'error', 'bad_levels');
  end if;
  if not public._assoc_subset_ok(p_modes, array['online', 'offline']) then
    return jsonb_build_object('ok', false, 'error', 'bad_modes');
  end if;
  if not public._assoc_subset_ok(p_roles, array['leader', 'study']) then
    return jsonb_build_object('ok', false, 'error', 'bad_roles');
  end if;
  if p_cohort is not null and (p_cohort < 1 or p_cohort > 99) then
    return jsonb_build_object('ok', false, 'error', 'bad_cohort');
  end if;
  if v_recruit not in ('', 'open', 'closed', 'wait') then
    return jsonb_build_object('ok', false, 'error', 'bad_recruit');
  end if;
  if exists (select 1 from public.assoc_members where lower(btrim(name)) = lower(v_name)) then
    return jsonb_build_object('ok', false, 'error', 'name_taken');
  end if;

  insert into public.assoc_members
    (name, region_code, city, intro, link_url,
     levels, modes, roles, cohort, recruit, pin_hash, status)
  values
    (v_name, p_region_code,
     btrim(coalesce(p_city, '')), v_intro, btrim(coalesce(p_link_url, '')),
     public._assoc_clean_arr(p_levels, array['elem', 'mid', 'high']),
     public._assoc_clean_arr(p_modes, array['online', 'offline']),
     public._assoc_clean_arr(p_roles, array['leader', 'study']),
     p_cohort, v_recruit,
     extensions.crypt(p_pin, extensions.gen_salt('bf', 8)), 'pending')
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id, 'status', 'pending');
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'name_taken');
end;
$$;

-- ---------- 5. 내 프로필 수정 ----------
drop function if exists public.assoc_update_profile(text, text, text, text, text, text, text, text, text);
create function public.assoc_update_profile(
  p_token       text,
  p_name        text,
  p_region_code text,
  p_city        text,
  p_intro       text,
  p_link_url    text,
  p_levels      text[],
  p_modes       text[],
  p_roles       text[],
  p_cohort      int,
  p_recruit     text,
  p_pin         text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  m         public.assoc_members;
  v_name    text := btrim(coalesce(p_name, ''));
  v_intro   text := btrim(coalesce(p_intro, ''));
  v_recruit text := coalesce(p_recruit, '');
begin
  m := public._assoc_by_token(p_token);
  if m.id is null then
    return jsonb_build_object('ok', false, 'error', 'no_session');
  end if;
  if length(v_name) < 2 then
    return jsonb_build_object('ok', false, 'error', 'name_short');
  end if;
  if not public._assoc_region_ok(p_region_code) then
    return jsonb_build_object('ok', false, 'error', 'region');
  end if;
  if exists (
    select 1 from public.assoc_members
     where lower(btrim(name)) = lower(v_name) and id <> m.id
  ) then
    return jsonb_build_object('ok', false, 'error', 'name_taken');
  end if;
  if length(v_intro) > 60 then
    return jsonb_build_object('ok', false, 'error', 'intro_long');
  end if;
  if not public._assoc_subset_ok(p_levels, array['elem', 'mid', 'high']) then
    return jsonb_build_object('ok', false, 'error', 'bad_levels');
  end if;
  if not public._assoc_subset_ok(p_modes, array['online', 'offline']) then
    return jsonb_build_object('ok', false, 'error', 'bad_modes');
  end if;
  if not public._assoc_subset_ok(p_roles, array['leader', 'study']) then
    return jsonb_build_object('ok', false, 'error', 'bad_roles');
  end if;
  if p_cohort is not null and (p_cohort < 1 or p_cohort > 99) then
    return jsonb_build_object('ok', false, 'error', 'bad_cohort');
  end if;
  if v_recruit not in ('', 'open', 'closed', 'wait') then
    return jsonb_build_object('ok', false, 'error', 'bad_recruit');
  end if;
  if p_pin is not null and p_pin <> '' and length(p_pin) < 4 then
    return jsonb_build_object('ok', false, 'error', 'pin_short');
  end if;

  update public.assoc_members
     set name        = v_name,
         region_code = p_region_code,
         city        = btrim(coalesce(p_city, '')),
         intro       = v_intro,
         link_url    = btrim(coalesce(p_link_url, '')),
         levels      = public._assoc_clean_arr(p_levels, array['elem', 'mid', 'high']),
         modes       = public._assoc_clean_arr(p_modes, array['online', 'offline']),
         roles       = public._assoc_clean_arr(p_roles, array['leader', 'study']),
         cohort      = p_cohort,
         recruit     = v_recruit,
         pin_hash    = case when p_pin is not null and p_pin <> ''
                            then extensions.crypt(p_pin, extensions.gen_salt('bf', 8))
                            else pin_hash end,
         updated_at  = now()
   where id = m.id;

  select * into m from public.assoc_members where id = m.id;

  return jsonb_build_object('ok', true, 'member', public._assoc_member_json(m));
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'name_taken');
end;
$$;

revoke all on function public.assoc_signup(text, text, text, text, text, text[], text[], text[], int, text, text) from public;
revoke all on function public.assoc_update_profile(text, text, text, text, text, text, text[], text[], text[], int, text, text) from public;
grant execute on function public.assoc_signup(text, text, text, text, text, text[], text[], text[], int, text, text) to anon, authenticated;
grant execute on function public.assoc_update_profile(text, text, text, text, text, text, text[], text[], text[], int, text, text) to anon, authenticated;

-- ---------- 6. 수업 문의 테이블 ----------
create table if not exists public.assoc_inquiries (
  id          uuid primary key default gen_random_uuid(),
  member_id   uuid not null references public.assoc_members(id) on delete cascade,
  parent_name text not null,
  contact     text not null,
  level       text not null default '',
  mode        text not null default '',
  body        text not null,
  status      text not null default 'new',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  constraint assoc_inquiries_level_chk  check (level in ('', 'elem', 'mid', 'high')),
  constraint assoc_inquiries_mode_chk   check (mode in ('', 'online', 'offline')),
  constraint assoc_inquiries_status_chk check (status in ('new', 'done'))
);

create index if not exists assoc_inquiries_member_idx
  on public.assoc_inquiries (member_id, created_at desc);

alter table public.assoc_inquiries enable row level security;
revoke all on public.assoc_inquiries from anon, authenticated;

-- 문의 1건 → json
create or replace function public._assoc_inquiry_json(q public.assoc_inquiries, p_member_name text default null)
returns jsonb
language sql
immutable
as $$
  select jsonb_build_object(
    'id',          q.id,
    'member_id',   q.member_id,
    'member_name', coalesce(p_member_name, ''),
    'parent_name', q.parent_name,
    'contact',     q.contact,
    'level',       q.level,
    'mode',        q.mode,
    'body',        q.body,
    'status',      q.status,
    'created_at',  q.created_at,
    'updated_at',  q.updated_at
  );
$$;
revoke all on function public._assoc_inquiry_json(public.assoc_inquiries, text) from public, anon, authenticated;

-- ---------- 7. 수업 문의 남기기 (학부모, 로그인 불필요) ----------
create or replace function public.assoc_inquiry_submit(
  p_member_id  uuid,
  p_parent_name text,
  p_contact    text,
  p_level      text,
  p_mode       text,
  p_body       text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_member  public.assoc_members;
  v_parent  text := btrim(coalesce(p_parent_name, ''));
  v_contact text := btrim(coalesce(p_contact, ''));
  v_level   text := btrim(coalesce(p_level, ''));
  v_mode    text := btrim(coalesce(p_mode, ''));
  v_body    text := btrim(coalesce(p_body, ''));
  v_digits  text;
  v_id      uuid;
begin
  if p_member_id is null then
    return jsonb_build_object('ok', false, 'error', 'not_member');
  end if;
  select * into v_member from public.assoc_members m
   where m.id = p_member_id and m.status = 'approved';
  if v_member.id is null then
    return jsonb_build_object('ok', false, 'error', 'not_member');
  end if;

  if length(v_parent) < 2 or length(v_parent) > 40 then
    return jsonb_build_object('ok', false, 'error', 'parent_name');
  end if;
  if length(v_contact) < 5 or length(v_contact) > 100 then
    return jsonb_build_object('ok', false, 'error', 'contact');
  end if;
  v_digits := regexp_replace(v_contact, '[^0-9]', '', 'g');
  if not (
    v_contact ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$'
    or (v_contact ~ '^[0-9()+\-. ]+$' and length(v_digits) between 7 and 15)
  ) then
    return jsonb_build_object('ok', false, 'error', 'contact');
  end if;
  if v_level not in ('', 'elem', 'mid', 'high') then
    return jsonb_build_object('ok', false, 'error', 'level');
  end if;
  if v_mode not in ('', 'online', 'offline') then
    return jsonb_build_object('ok', false, 'error', 'mode');
  end if;
  if length(v_body) < 5 or length(v_body) > 500 then
    return jsonb_build_object('ok', false, 'error', 'body');
  end if;

  insert into public.assoc_inquiries (member_id, parent_name, contact, level, mode, body)
  values (p_member_id, v_parent, v_contact, v_level, v_mode, v_body)
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id, 'status', 'new');
end;
$$;

-- ---------- 8. 받은 수업 문의 (본인만 / 관리자는 전체) ----------
create or replace function public.assoc_inquiries_mine(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.assoc_members;
begin
  me := public._assoc_by_token(p_token);
  if me.id is null then
    return jsonb_build_object('ok', false, 'error', 'no_session');
  end if;

  return jsonb_build_object(
    'ok', true,
    'is_admin', me.is_admin,
    'inquiries', coalesce((
      select jsonb_agg(public._assoc_inquiry_json(q, m.name)
                       order by (q.status = 'new') desc, q.created_at desc)
        from public.assoc_inquiries q
        join public.assoc_members m on m.id = q.member_id
       where me.is_admin or q.member_id = me.id
    ), '[]'::jsonb)
  );
end;
$$;

-- ---------- 9. 문의 처리 상태 (new ↔ done) ----------
create or replace function public.assoc_inquiry_mark(
  p_token  text,
  p_id     uuid,
  p_status text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me     public.assoc_members;
  q      public.assoc_inquiries;
  v_name text;
begin
  me := public._assoc_by_token(p_token);
  if me.id is null then
    return jsonb_build_object('ok', false, 'error', 'no_session');
  end if;
  if p_status not in ('new', 'done') then
    return jsonb_build_object('ok', false, 'error', 'bad_status');
  end if;

  update public.assoc_inquiries i
     set status = p_status, updated_at = now()
   where i.id = p_id and (me.is_admin or i.member_id = me.id)
  returning i.* into q;

  if q.id is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  select name into v_name from public.assoc_members where id = q.member_id;
  return jsonb_build_object('ok', true, 'inquiry', public._assoc_inquiry_json(q, v_name));
end;
$$;

revoke all on function public.assoc_inquiry_submit(uuid, text, text, text, text, text) from public;
revoke all on function public.assoc_inquiries_mine(text) from public;
revoke all on function public.assoc_inquiry_mark(text, uuid, text) from public;
grant execute on function public.assoc_inquiry_submit(uuid, text, text, text, text, text) to anon, authenticated;
grant execute on function public.assoc_inquiries_mine(text) to anon, authenticated;
grant execute on function public.assoc_inquiry_mark(text, uuid, text) to anon, authenticated;

-- PostgREST 스키마 캐시 새로고침
notify pgrst, 'reload schema';

-- ---------- 확인 ----------
select name, region_code, status, is_admin, levels, modes, roles, cohort, recruit,
       role_title, programs, intro
  from public.assoc_members order by created_at;
