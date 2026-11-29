-- Tracks which unconfirmed accounts have been synced into the Brevo
-- "NounCompass Unconfirmed Accounts" list, so the daily cron can (a) catch
-- any signup where the inline sync failed and (b) remove a contact from
-- that list once they confirm, so the reminder automation stops nudging
-- someone who already verified.
create table if not exists public.unconfirmed_account_brevo_syncs (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  synced_at timestamptz not null default now(),
  removed_at timestamptz
);

alter table public.unconfirmed_account_brevo_syncs enable row level security;

-- Service-role only: this table backs an operational sync job, not anything
-- a user or client reads directly.
revoke all on public.unconfirmed_account_brevo_syncs from public, anon, authenticated;
grant all on public.unconfirmed_account_brevo_syncs to service_role;

-- Unconfirmed accounts that have never been synced to Brevo yet. Covers both
-- the one-time backfill of existing unconfirmed accounts and any signup
-- where the inline sync call failed.
create or replace function public.select_unsynced_unconfirmed_accounts(p_limit integer)
returns table (user_id uuid, email text)
language sql
security definer
set search_path = public
as $$
  select u.id, u.email::text
  from auth.users u
  where u.email_confirmed_at is null
    and u.email is not null
    and not exists (
      select 1 from public.unconfirmed_account_brevo_syncs s where s.user_id = u.id
    )
  order by u.created_at asc
  limit greatest(least(p_limit, 500), 0);
$$;

revoke all on function public.select_unsynced_unconfirmed_accounts(integer)
  from public, anon, authenticated;
grant execute on function public.select_unsynced_unconfirmed_accounts(integer)
  to service_role;

-- Previously-synced accounts that have since confirmed their email and have
-- not yet been removed from the Brevo list. Stops the reminder sequence for
-- anyone who verifies mid-way through it.
create or replace function public.select_confirmed_accounts_to_unsync(p_limit integer)
returns table (user_id uuid, email text)
language sql
security definer
set search_path = public
as $$
  select u.id, u.email::text
  from public.unconfirmed_account_brevo_syncs s
  join auth.users u on u.id = s.user_id
  where s.removed_at is null
    and u.email_confirmed_at is not null
  order by s.synced_at asc
  limit greatest(least(p_limit, 500), 0);
$$;

revoke all on function public.select_confirmed_accounts_to_unsync(integer)
  from public, anon, authenticated;
grant execute on function public.select_confirmed_accounts_to_unsync(integer)
  to service_role;

-- Sanity checks before enabling the cron flag, run with the service role:
--   select count(*) from public.select_unsynced_unconfirmed_accounts(500);
--   select count(*) from public.select_confirmed_accounts_to_unsync(500);
