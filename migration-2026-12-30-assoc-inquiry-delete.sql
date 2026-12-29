-- =========================================================
-- 인문고전독서지도사협회 — 2026-12-30 받은 수업 문의 삭제
-- Supabase 프로젝트: lijwolhwjbbsokodzrzm (인문고전 북클럽과 같은 프로젝트)
--
-- assoc_inquiry_delete(p_token text, p_id uuid)
--   · 토큰이 유효한 회원만 (없으면 no_session)
--   · 본인에게 온 문의(member_id = me.id) 또는 관리자(me.is_admin = true)만 삭제
--   · 없거나 남의 문의면 not_found (존재 여부를 드러내지 않음)
--   · anon / authenticated 실행 권한 부여 (다른 RPC와 같은 security definer 패턴)
--   · assoc_inquiries 테이블 직접 접근 권한은 그대로 두지 않는다(RLS·권한 회수 유지)
-- =========================================================

create or replace function public.assoc_inquiry_delete(
  p_token text,
  p_id    uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  me      public.assoc_members;
  v_del   uuid;
begin
  me := public._assoc_by_token(p_token);
  if me.id is null then
    return jsonb_build_object('ok', false, 'error', 'no_session');
  end if;
  if p_id is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  delete from public.assoc_inquiries i
   where i.id = p_id
     and (me.is_admin or i.member_id = me.id)
  returning i.id into v_del;

  if v_del is null then
    return jsonb_build_object('ok', false, 'error', 'not_found');
  end if;

  return jsonb_build_object('ok', true, 'id', v_del);
end;
$$;

revoke all on function public.assoc_inquiry_delete(text, uuid) from public;
grant execute on function public.assoc_inquiry_delete(text, uuid) to anon, authenticated;

-- PostgREST 스키마 캐시 새로고침
notify pgrst, 'reload schema';

-- ---------- 확인 ----------
select p.proname as fn,
       pg_get_function_identity_arguments(p.oid) as args,
       has_function_privilege('anon', p.oid, 'execute') as anon_exec,
       has_function_privilege('authenticated', p.oid, 'execute') as auth_exec,
       has_function_privilege('public', p.oid, 'execute') as pub_exec
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.proname = 'assoc_inquiry_delete';
