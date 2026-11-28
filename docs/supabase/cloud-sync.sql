begin;

create schema if not exists mango_private;
revoke all on schema mango_private from public, anon, authenticated;

create sequence if not exists mango_private.sync_revision;

create table if not exists mango_private.sync_records (
  owner_id uuid not null references auth.users(id) on delete cascade,
  record_key text not null,
  revision bigint not null,
  value jsonb,
  primary key (owner_id, record_key)
);

alter table mango_private.sync_records enable row level security;
create index if not exists sync_records_owner_revision
  on mango_private.sync_records (owner_id, revision);

create or replace function public.mango_sync(after_revision bigint, changes jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  owner uuid := auth.uid();
  change jsonb;
  record_id text;
  next_value jsonb;
  expected_revision bigint;
  current_revision bigint;
  since_revision bigint := greatest(coalesce(after_revision, 0), 0);
  rejected text[] := '{}';
begin
  if owner is null then
    raise exception 'Sign-in required' using errcode = '42501';
  end if;
  if jsonb_typeof(changes) is distinct from 'array' then
    raise exception 'Expected an array of changes' using errcode = '22023';
  end if;

  -- Serialize each account's revisions so a reader cannot miss a later commit.
  perform pg_advisory_xact_lock(hashtextextended(owner::text, 0));
  for change in select items.value from jsonb_array_elements(changes) as items(value) loop
    record_id := change->>'key';
    next_value := nullif(change->'value', 'null'::jsonb);
    expected_revision := (change->>'revision')::bigint;
    if record_id is null or (record_id <> 'selection' and
       record_id !~ '^(theme:[A-Za-z0-9_-]+(:[A-Za-z0-9_-]+)?|notes:[A-Za-z0-9_-]+|links:[A-Za-z0-9_-]+)$')
       or char_length(record_id) > 100 or expected_revision is null or expected_revision < 0
       or (next_value is not null and jsonb_typeof(next_value) <> 'object') then
      raise exception 'Invalid sync record' using errcode = '22023';
    end if;

    -- Block uploaded images in backgrounds, slideshows and Canvas on the server too.
    if record_id like 'theme:%' and (
       next_value #>> '{background,assetId}' like 'asset:%'
       or jsonb_path_exists(next_value, '$.background.assetIds[*] ? (@ starts with "asset:")')
       or jsonb_path_exists(next_value, '$.canvas.layers[*] ? (@.type == "image").props.assetId ? (@ starts with "asset:")')
    ) then
      raise exception 'Uploaded images must stay on the device' using errcode = '22023';
    end if;

    select r.revision into current_revision
      from mango_private.sync_records r where r.owner_id = owner and r.record_key = record_id;
    if coalesce(current_revision, 0) = expected_revision then
      insert into mango_private.sync_records (owner_id, record_key, revision, value)
      values (owner, record_id, nextval('mango_private.sync_revision'), next_value)
      on conflict (owner_id, record_key) do update
      set revision = excluded.revision, value = excluded.value;
    else
      rejected := array_append(rejected, record_id);
    end if;
  end loop;

  return jsonb_build_object(
    'cursor', coalesce((select max(r.revision) from mango_private.sync_records r where r.owner_id = owner), 0),
    'records', coalesce((
      select jsonb_agg(jsonb_build_object('key', r.record_key, 'revision', r.revision, 'value', r.value) order by r.revision)
      from mango_private.sync_records r
      where r.owner_id = owner and (r.revision > since_revision or r.record_key = any(rejected))
    ), '[]'::jsonb)
  );
end;
$$;

revoke all on function public.mango_sync(bigint, jsonb) from public, anon, authenticated;
grant execute on function public.mango_sync(bigint, jsonb) to authenticated;

commit;
