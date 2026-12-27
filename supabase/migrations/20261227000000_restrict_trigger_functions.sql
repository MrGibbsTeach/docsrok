-- These only ever run from triggers. Nobody should be able to call them through the API.
grant execute on function public.handle_new_user() to supabase_auth_admin;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.handle_updated_at() from public, anon, authenticated;
alter function public.handle_updated_at() set search_path = '';
