-- Last time each signed-in student was seen on the site (written at most about once a day).
create table if not exists public.user_activity (
  user_id uuid primary key references auth.users(id) on delete cascade,
  last_seen_at timestamptz not null default now()
);

alter table public.user_activity enable row level security;
revoke all on public.user_activity from public, anon, authenticated;
grant all on public.user_activity to service_role;

-- Verified users with their most recent activity from any source.
create or replace function public.admin_user_activity()
returns table (user_id uuid, email text, display_name text, last_activity timestamptz)
language sql
security definer
set search_path = public
as $$
  select u.id, u.email::text, p.display_name::text,
    greatest(
      a.last_seen_at,
      u.last_sign_in_at,
      (select max(t.updated_at) from public.user_tool_activity t where t.user_id = u.id),
      (select max(s.created_at) from public.ai_practice_sessions s where s.user_id = u.id)
    )
  from auth.users u
  left join public.profiles p on p.id = u.id
  left join public.user_activity a on a.user_id = u.id
  where u.email_confirmed_at is not null
  order by 4 desc nulls last;
$$;

revoke all on function public.admin_user_activity() from public, anon, authenticated;
grant execute on function public.admin_user_activity() to service_role;
