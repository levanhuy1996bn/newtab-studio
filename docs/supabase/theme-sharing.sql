begin;

create schema if not exists mango_private;
revoke all on schema mango_private from public, anon, authenticated;
create extension if not exists pg_cron;

create table if not exists mango_private.theme_shares (
  token text primary key check (token ~ '^[a-f0-9]{64}$'),
  owner_id uuid not null references auth.users(id) on delete cascade,
  source_id text not null,
  snapshot jsonb not null,
  created_at timestamptz not null default statement_timestamp(),
  expires_at timestamptz not null default statement_timestamp() + interval '168 hours'
);
alter table mango_private.theme_shares enable row level security;
revoke all on mango_private.theme_shares from public, anon, authenticated;
create index if not exists theme_shares_owner_source on mango_private.theme_shares (owner_id, source_id);
create index if not exists theme_shares_expiry on mango_private.theme_shares (expires_at);

create or replace function public.mango_share_create(p_source text, p_snapshot jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  owner uuid := auth.uid();
  created mango_private.theme_shares;
begin
  if owner is null then
    raise exception 'Sign-in required' using errcode = '42501';
  end if;
  if p_source is null or p_source !~ '^[a-zA-Z0-9_-]{1,64}(:[a-zA-Z0-9_-]{1,64})?$'
    or jsonb_typeof(p_snapshot) is distinct from 'object'
    or octet_length(p_snapshot::text) > 65536
    or p_snapshot->'version' is distinct from '1'::jsonb
    or jsonb_typeof(p_snapshot->'name') is distinct from 'string'
    or char_length(p_snapshot->>'name') not between 1 and 60
    or jsonb_typeof(p_snapshot->'presetId') is distinct from 'string'
    or jsonb_typeof(p_snapshot#>'{canvas,layers}') is distinct from 'array'
    or coalesce(p_snapshot#>>'{background,assetId}', '') like 'asset:%'
    or exists (select from jsonb_array_elements_text(
      case when jsonb_typeof(p_snapshot#>'{background,assetIds}') = 'array'
        then p_snapshot#>'{background,assetIds}' else '[]'::jsonb end
    ) as ids(id) where id like 'asset:%')
  then raise exception 'Invalid theme snapshot' using errcode = '22023';
  end if;
  if exists (
    select from jsonb_array_elements(p_snapshot#>'{canvas,layers}') as items(layer)
    where coalesce(layer#>>'{props,assetId}', '') like 'asset:%'
      or coalesce(layer#>'{props,config}', '{}'::jsonb) ?| array['title','name','date','time','links','videoId']
  ) then
    raise exception 'Only sample widget data can be shared' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('mango-share:' || owner::text, 0));
  if (select count(*) from mango_private.theme_shares
      where owner_id = owner and expires_at > statement_timestamp()) >= 50 then
    raise exception 'Active share limit' using errcode = 'PT429';
  end if;
  insert into mango_private.theme_shares (token, owner_id, source_id, snapshot)
    values (replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''), owner, p_source, p_snapshot)
    returning * into created;
  return jsonb_build_object('token', created.token, 'expires_at', created.expires_at);
end;
$$;

create or replace function public.mango_share_read(p_token text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('snapshot', snapshot, 'expires_at', expires_at)
  from mango_private.theme_shares
  where token = p_token and expires_at > statement_timestamp();
$$;

create or replace function public.mango_share_list(p_source text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('token', token, 'expires_at', expires_at)
    order by created_at desc), '[]'::jsonb)
  from mango_private.theme_shares
  where owner_id = auth.uid() and source_id = p_source and expires_at > statement_timestamp();
$$;

create or replace function public.mango_share_revoke(p_token text)
returns boolean language sql security definer set search_path = '' as $$
  with removed as (
    delete from mango_private.theme_shares where token = p_token and owner_id = auth.uid()
    returning token
  ) select exists (select from removed);
$$;

revoke all on function public.mango_share_create(text, jsonb) from public, anon, authenticated;
revoke all on function public.mango_share_read(text) from public, anon, authenticated;
revoke all on function public.mango_share_list(text) from public, anon, authenticated;
revoke all on function public.mango_share_revoke(text) from public, anon, authenticated;
grant execute on function public.mango_share_create(text, jsonb) to authenticated;
grant execute on function public.mango_share_read(text) to anon, authenticated;
grant execute on function public.mango_share_list(text) to authenticated;
grant execute on function public.mango_share_revoke(text) to authenticated;

select cron.schedule('mango-theme-share-cleanup', '*/15 * * * *', $job$
  delete from mango_private.theme_shares where expires_at <= statement_timestamp();
  delete from cron.job_run_details as runs
  using cron.job as job
  where runs.jobid = job.jobid and job.jobname = 'mango-theme-share-cleanup'
    and job.username = current_user and runs.end_time < statement_timestamp() - interval '168 hours';
$job$);

notify pgrst, 'reload schema';
commit;
