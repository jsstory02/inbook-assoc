-- =========================================================
-- 인문고전독서지도사협회 — 정회원 명부(지도) 테이블 + RPC
-- Supabase 프로젝트: lijwolhwjbbsokodzrzm (인문고전 북클럽과 같은 프로젝트)
-- 2026-12-13
--
-- * 회원은 직접 테이블을 읽지 못합니다(RLS + 권한 회수).
--   공개 조회·가입 신청·로그인·프로필 수정·관리자 승인만
--   security definer 함수로 anon key에서 호출합니다.
-- * pin_hash 밖으로 나가지 않습니다(_assoc_member_json 참고).
-- =========================================================

create extension if not exists pgcrypto with schema extensions;

-- ---------- 테이블 ----------
create table if not exists public.assoc_members (
  id          uuid primary key default gen_random_uuid(),
  name        text        not null,
  region_code text        not null,                 -- seoul, gyeonggi, gangwon, chungbuk, chungnam, jeonbuk, jeonnam, gyeongbuk, gyeongnam, jeju
  city        text        not null default '',      -- 세부 지역 (예: 전남 나주시)
  role_title  text        not null default '',      -- 예: 정회원 · 대표 / 정회원 · 테이블리더
  intro       text        not null default '',      -- 한 줄 소개
  programs    text        not null default '',      -- 운영 반·활동 분야 (쉼표로 구분)
  link_url    text        not null default '',      -- 인스타·블로그·모임 링크 (줄바꿈/쉼표로 여러 개)
  pin_hash    text        not null,
  token       text,                                 -- 로그인 세션 토큰(로그인 때마다 새로 발급)
  status      text        not null default 'pending'
                          check (status in ('pending', 'approved', 'rejected')),
  is_admin    boolean     not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create unique index if not exists assoc_members_name_key
  on public.assoc_members (lower(btrim(name)));

alter table public.assoc_members enable row level security;
revoke all on public.assoc_members from anon, authenticated;

-- ---------- 내부 도우미 ----------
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
    'link_url',    m.link_url,
    'status',      m.status,
    'is_admin',    m.is_admin,
    'created_at',  m.created_at,
    'updated_at',  m.updated_at
  );
$$;

create or replace function public._assoc_region_ok(p_region text)
returns boolean
language sql
immutable
as $$
  select coalesce(p_region, '') = any (array[
    'seoul','gyeonggi','gangwon','chungbuk','chungnam',
    'jeonbuk','jeonnam','gyeongbuk','gyeongnam','jeju'
  ]);
$$;

-- 토큰으로 회원 찾기(없으면 null)
create or replace function public._assoc_by_token(p_token text)
returns public.assoc_members
language sql
stable
security definer
set search_path = public
as $$
  select * from public.assoc_members
   where p_token is not null and p_token <> '' and token = p_token
   limit 1;
$$;

revoke all on function public._assoc_member_json(public.assoc_members) from public, anon, authenticated;
revoke all on function public._assoc_region_ok(text) from public, anon, authenticated;
revoke all on function public._assoc_by_token(text) from public, anon, authenticated;

-- ---------- 공개: 승인된 회원만 ----------
create or replace function public.assoc_public_members()
returns table (
  id          uuid,
  name        text,
  region_code text,
  city        text,
  role_title  text,
  intro       text,
  programs    text,
  link_url    text
)
language sql
stable
security definer
set search_path = public
as $$
  select m.id, m.name, m.region_code, m.city, m.role_title, m.intro, m.programs, m.link_url
    from public.assoc_members m
   where m.status = 'approved'
   order by m.created_at asc;
$$;

-- ---------- 가입 신청 ----------
create or replace function public.assoc_signup(
  p_name        text,
  p_region_code text,
  p_city        text,
  p_role_title  text,
  p_intro       text,
  p_programs    text,
  p_link_url    text,
  p_pin         text
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  v_name text := btrim(coalesce(p_name, ''));
  v_id   uuid;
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
  if exists (select 1 from public.assoc_members where lower(btrim(name)) = lower(v_name)) then
    return jsonb_build_object('ok', false, 'error', 'name_taken');
  end if;

  insert into public.assoc_members
    (name, region_code, city, role_title, intro, programs, link_url, pin_hash, status)
  values
    (v_name, p_region_code,
     btrim(coalesce(p_city, '')), btrim(coalesce(p_role_title, '')),
     btrim(coalesce(p_intro, '')), btrim(coalesce(p_programs, '')),
     btrim(coalesce(p_link_url, '')),
     extensions.crypt(p_pin, extensions.gen_salt('bf', 8)), 'pending')
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id, 'status', 'pending');
exception
  when unique_violation then
    return jsonb_build_object('ok', false, 'error', 'name_taken');
end;
$$;

-- ---------- 로그인 ----------
create or replace function public.assoc_login(p_name text, p_pin text)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  m       public.assoc_members;
  v_token text;
begin
  select * into m
    from public.assoc_members
   where lower(btrim(name)) = lower(btrim(coalesce(p_name, '')))
   limit 1;

  if m.id is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;
  if m.status = 'rejected' then
    return jsonb_build_object('ok', false, 'error', 'rejected');
  end if;
  if extensions.crypt(coalesce(p_pin, ''), m.pin_hash) <> m.pin_hash then
    return jsonb_build_object('ok', false, 'error', 'bad_pin');
  end if;

  v_token := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  update public.assoc_members
     set token = v_token, updated_at = now()
   where id = m.id;

  return jsonb_build_object(
    'ok',     true,
    'token',  v_token,
    'member', public._assoc_member_json(m)
  );
end;
$$;

-- ---------- 세션 확인 ----------
create or replace function public.assoc_me(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  m public.assoc_members;
begin
  m := public._assoc_by_token(p_token);
  if m.id is null then
    return jsonb_build_object('ok', false, 'error', 'no_session');
  end if;
  return jsonb_build_object('ok', true, 'member', public._assoc_member_json(m));
end;
$$;

-- ---------- 내 프로필 수정 ----------
create or replace function public.assoc_update_profile(
  p_token       text,
  p_name        text,
  p_region_code text,
  p_city        text,
  p_role_title  text,
  p_intro       text,
  p_programs    text,
  p_link_url    text,
  p_pin         text default null
)
returns jsonb
language plpgsql
security definer
set search_path = public, extensions
as $$
declare
  m      public.assoc_members;
  v_name text := btrim(coalesce(p_name, ''));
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
  if p_pin is not null and p_pin <> '' and length(p_pin) < 4 then
    return jsonb_build_object('ok', false, 'error', 'pin_short');
  end if;

  update public.assoc_members
     set name        = v_name,
         region_code = p_region_code,
         city        = btrim(coalesce(p_city, '')),
         role_title  = btrim(coalesce(p_role_title, '')),
         intro       = btrim(coalesce(p_intro, '')),
         programs    = btrim(coalesce(p_programs, '')),
         link_url    = btrim(coalesce(p_link_url, '')),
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

-- ---------- 관리자: 회원 목록 ----------
create or replace function public.assoc_admin_list(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.assoc_members;
begin
  me := public._assoc_by_token(p_token);
  if me.id is null or not me.is_admin then
    return jsonb_build_object('ok', false, 'error', 'not_admin');
  end if;

  return jsonb_build_object(
    'ok', true,
    'members', coalesce((
      select jsonb_agg(public._assoc_member_json(m)
                       order by (m.status = 'pending') desc, m.created_at desc)
        from public.assoc_members m
    ), '[]'::jsonb)
  );
end;
$$;

-- ---------- 관리자: 승인 / 반려 ----------
create or replace function public.assoc_admin_decide(
  p_token     text,
  p_member_id uuid,
  p_status    text
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me public.assoc_members;
  m  public.assoc_members;
begin
  me := public._assoc_by_token(p_token);
  if me.id is null or not me.is_admin then
    return jsonb_build_object('ok', false, 'error', 'not_admin');
  end if;
  if p_status not in ('pending', 'approved', 'rejected') then
    return jsonb_build_object('ok', false, 'error', 'bad_status');
  end if;
  if p_member_id = me.id and p_status <> 'approved' then
    return jsonb_build_object('ok', false, 'error', 'self');
  end if;

  update public.assoc_members
     set status = p_status, updated_at = now()
   where id = p_member_id
  returning * into m;

  if m.id is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  return jsonb_build_object('ok', true, 'member', public._assoc_member_json(m));
end;
$$;

-- ---------- 권한 ----------
revoke all on function public.assoc_public_members() from public;
revoke all on function public.assoc_signup(text, text, text, text, text, text, text, text) from public;
revoke all on function public.assoc_login(text, text) from public;
revoke all on function public.assoc_me(text) from public;
revoke all on function public.assoc_update_profile(text, text, text, text, text, text, text, text, text) from public;
revoke all on function public.assoc_admin_list(text) from public;
revoke all on function public.assoc_admin_decide(text, uuid, text) from public;

grant execute on function public.assoc_public_members() to anon, authenticated;
grant execute on function public.assoc_signup(text, text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.assoc_login(text, text) to anon, authenticated;
grant execute on function public.assoc_me(text) to anon, authenticated;
grant execute on function public.assoc_update_profile(text, text, text, text, text, text, text, text, text) to anon, authenticated;
grant execute on function public.assoc_admin_list(text) to anon, authenticated;
grant execute on function public.assoc_admin_decide(text, uuid, text) to anon, authenticated;

-- ---------- 초기 회원: 이지영 선생님(대표 · 관리자) ----------
insert into public.assoc_members
  (name, region_code, city, role_title, intro, programs, link_url, pin_hash, status, is_admin)
select
  '이지영',
  'jeonnam',
  '전남 나주시',
  '정회원 · 대표 · 고여세 운영',
  '아이들이 스스로 질문을 만들고, 그 질문으로 책을 다시 읽는 수업을 합니다. 대방과 온라인 반에서 아이들의 질문과 글쓰기를 함께 봅니다.',
  '대방 반, 온라인 반, 고여세 운영',
  E'https://inbookclub.vercel.app\nhttps://instagram.com/js.story',
  extensions.crypt('362020', extensions.gen_salt('bf', 8)),
  'approved',
  true
where not exists (
  select 1 from public.assoc_members where lower(btrim(name)) = '이지영'
);

-- PostgREST 스키마 캐시 새로고침
notify pgrst, 'reload schema';

-- ---------- 확인 ----------
select name, region_code, city, status, is_admin from public.assoc_members order by created_at;
