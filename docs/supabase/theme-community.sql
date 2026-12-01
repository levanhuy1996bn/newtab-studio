begin;

create schema if not exists mango_private;
revoke all on schema mango_private from public, anon, authenticated;

-- This catalog matches src/themeCatalog.js and src/background.js in the extension.
-- Add new bundled assets here before allowing them in submissions.
create table if not exists mango_private.community_presets (
  id text primary key,
  picture_id text
);
insert into mango_private.community_presets (id, picture_id) values
  ('forest-hour', 'bundled:forest-road'),
  ('alpine-air', 'bundled:summit-view'),
  ('lanterns-after-rain', 'bundled:lanterns-after-rain'),
  ('cedar-path', 'bundled:cedar-path'),
  ('summit-of-clouds', 'bundled:summit-of-clouds'),
  ('coastal-train', 'bundled:coastal-train'),
  ('silver-headland', 'bundled:silver-headland'),
  ('hushed-coast', 'bundled:hushed-coast'),
  ('copper-bluff', 'bundled:copper-bluff'),
  ('green-headland', 'bundled:green-headland'),
  ('strata-shore', 'bundled:strata-shore'),
  ('pine-footpath', 'bundled:pine-footpath'),
  ('sea-through-pines', 'bundled:sea-through-pines'),
  ('figure-by-the-sea', 'bundled:figure-by-the-sea'),
  ('last-light-on-rocks', 'bundled:last-light-on-rocks'),
  ('boats-at-low-tide', 'bundled:boats-at-low-tide'),
  ('ember-tide', 'bundled:ember-tide'),
  ('islands-in-blue', 'bundled:islands-in-blue'),
  ('valley-through-leaves', 'bundled:valley-through-leaves'),
  ('temple-in-mist', 'bundled:temple-in-mist'),
  ('harbor-lights', 'bundled:harbor-lights'),
  ('karst-lake-temple', 'bundled:karst-lake-temple'),
  ('valley-from-above', 'bundled:valley-from-above'),
  ('avenue-at-night', 'bundled:avenue-at-night'),
  ('stone-village-square', 'bundled:stone-village-square'),
  ('roofs-in-the-clouds', 'bundled:roofs-in-the-clouds'),
  ('castle-at-blue-hour', 'bundled:castle-at-blue-hour'),
  ('basket-boats-bay', 'bundled:basket-boats-bay'),
  ('meadow-between-ridges', 'bundled:meadow-between-ridges'),
  ('terraces-in-the-mist', 'bundled:terraces-in-the-mist'),
  ('arms-open-above-valley', 'bundled:arms-open-above-valley'),
  ('pine-at-the-shore', 'bundled:pine-at-the-shore'),
  ('watching-the-reservoir', 'bundled:watching-the-reservoir'),
  ('moss-roof-hamlet', 'bundled:moss-roof-hamlet'),
  ('fireflies-under-a-gold-moon', 'bundled:fireflies-under-a-gold-moon'),
  ('avenue-under-soft-clouds', 'bundled:avenue-under-soft-clouds'),
  ('conan-sunlit-kick', 'bundled:conan-sunlit-kick'),
  ('moonlit-rooftop-rendezvous', 'bundled:moonlit-rooftop-rendezvous'),
  ('conan-night-chase', 'bundled:conan-night-chase'),
  ('paper-in-late-light', 'bundled:paper-in-late-light'),
  ('conan-coastal-platform', 'bundled:conan-coastal-platform'),
  ('doraemon-town-and-hill', 'bundled:doraemon-town-and-hill'),
  ('doraemon-paper-planes', 'bundled:doraemon-paper-planes'),
  ('doraemon-treetop-picnic', 'bundled:doraemon-treetop-picnic'),
  ('doraemon-city-flight', 'bundled:doraemon-city-flight'),
  ('doraemon-ocean-adventure', 'bundled:doraemon-ocean-adventure'),
  ('village-after-rain', 'bundled:village-after-rain'),
  ('evening-ferry', 'bundled:evening-ferry'),
  ('blue-marble', 'bundled:blue-marble'),
  ('martian-dunes', 'bundled:mars-dunes'),
  ('cosmic-cliffs', 'bundled:cosmic-cliffs'),
  ('rings-over-ice', 'bundled:rings-over-ice'),
  ('violet-nebula', 'bundled:violet-nebula'),
  ('aurora-from-orbit', 'bundled:aurora-from-orbit'),
  ('dune-walk', null),
  ('pacific-tide', null),
  ('moss-valley', null),
  ('clay-coast', null),
  ('lavender-dusk', null),
  ('peach-sunrise', null),
  ('blue-meridian', null),
  ('after-the-rain', null),
  ('high-clouds', null),
  ('summer-eclipse', null),
  ('quiet-linen', null),
  ('ink-and-paper', null),
  ('soft-sage', null),
  ('ceramic', null),
  ('blueprint', null),
  ('daylight', null),
  ('film-club', null),
  ('radio-days', null),
  ('postcard', null),
  ('soda-shop', null),
  ('golden-vinyl', null),
  ('desert-motel', null),
  ('color-current', null),
  ('glass-garden', null),
  ('spectrum', null),
  ('soft-orbit', null),
  ('folded-light', null),
  ('isobar', null),
  ('midnight-orbit', null),
  ('moonlit-water', null),
  ('northern-lights', null),
  ('city-grid', null),
  ('dark-matter', null),
  ('late-train', null)
on conflict (id) do update set picture_id = excluded.picture_id;

create table if not exists mango_private.community_pictures (id text primary key);
insert into mango_private.community_pictures (id) values
  ('bundled:blue-marble'),
  ('bundled:mars-dunes'),
  ('bundled:cosmic-cliffs'),
  ('bundled:forest-road'),
  ('bundled:summit-view'),
  ('bundled:cedar-path'),
  ('bundled:summit-of-clouds'),
  ('bundled:coastal-train'),
  ('bundled:village-after-rain'),
  ('bundled:evening-ferry'),
  ('bundled:lanterns-after-rain'),
  ('bundled:silver-headland'),
  ('bundled:hushed-coast'),
  ('bundled:copper-bluff'),
  ('bundled:green-headland'),
  ('bundled:strata-shore'),
  ('bundled:pine-footpath'),
  ('bundled:sea-through-pines'),
  ('bundled:figure-by-the-sea'),
  ('bundled:last-light-on-rocks'),
  ('bundled:boats-at-low-tide'),
  ('bundled:ember-tide'),
  ('bundled:islands-in-blue'),
  ('bundled:valley-through-leaves'),
  ('bundled:temple-in-mist'),
  ('bundled:harbor-lights'),
  ('bundled:karst-lake-temple'),
  ('bundled:valley-from-above'),
  ('bundled:avenue-at-night'),
  ('bundled:stone-village-square'),
  ('bundled:roofs-in-the-clouds'),
  ('bundled:castle-at-blue-hour'),
  ('bundled:basket-boats-bay'),
  ('bundled:meadow-between-ridges'),
  ('bundled:terraces-in-the-mist'),
  ('bundled:arms-open-above-valley'),
  ('bundled:pine-at-the-shore'),
  ('bundled:watching-the-reservoir'),
  ('bundled:moss-roof-hamlet'),
  ('bundled:fireflies-under-a-gold-moon'),
  ('bundled:avenue-under-soft-clouds'),
  ('bundled:conan-sunlit-kick'),
  ('bundled:moonlit-rooftop-rendezvous'),
  ('bundled:conan-night-chase'),
  ('bundled:paper-in-late-light'),
  ('bundled:conan-coastal-platform'),
  ('bundled:doraemon-town-and-hill'),
  ('bundled:doraemon-paper-planes'),
  ('bundled:doraemon-treetop-picnic'),
  ('bundled:doraemon-city-flight'),
  ('bundled:doraemon-ocean-adventure'),
  ('bundled:rings-over-ice'),
  ('bundled:violet-nebula'),
  ('bundled:aurora-from-orbit')
on conflict do nothing;

-- Grant a reviewer by adding their Supabase Auth user UUID through the SQL Editor.
create table if not exists mango_private.community_reviewers (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create sequence if not exists mango_private.community_publication_seq;
create table if not exists mango_private.community_themes (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  source_id text not null,
  snapshot jsonb not null,
  picture_id text not null references mango_private.community_pictures(id),
  description text not null,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reason text not null default '',
  published_no bigint,
  updated_at timestamptz not null default statement_timestamp(),
  unique (owner_id, source_id),
  check ((status = 'approved') = (published_no is not null))
);
create unique index if not exists community_publication on mango_private.community_themes(published_no)
  where status = 'approved';
create index if not exists community_review_queue on mango_private.community_themes(status, id);

create table if not exists mango_private.community_submission_limits (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  submitted_at timestamptz[] not null check (cardinality(submitted_at) between 1 and 10)
);

alter table mango_private.community_presets enable row level security;
alter table mango_private.community_pictures enable row level security;
alter table mango_private.community_reviewers enable row level security;
alter table mango_private.community_themes enable row level security;
alter table mango_private.community_submission_limits enable row level security;
revoke all on mango_private.community_presets, mango_private.community_pictures,
  mango_private.community_reviewers, mango_private.community_themes,
  mango_private.community_submission_limits from public, anon, authenticated;

create or replace function mango_private.community_search(value text)
returns text language sql immutable strict set search_path = '' as $$
  select replace(regexp_replace(lower(normalize(value, NFD)), '[̀-ͯ]', '', 'g'), 'đ', 'd');
$$;

create or replace function public.mango_community_can_review()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select from mango_private.community_reviewers where user_id = auth.uid());
$$;

create or replace function public.mango_community_submit(p_source text, p_snapshot jsonb, p_description text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  picture text;
  entry mango_private.community_themes;
  submitted_now timestamptz;
  recent_submissions timestamptz[];
  pv jsonb := p_snapshot->'background';
  layers jsonb := p_snapshot#>'{canvas,layers}';
begin
  if uid is null then raise exception 'Sign-in required' using errcode = '42501'; end if;
  if p_source is null or p_source !~ '^[a-zA-Z0-9_-]{1,64}(:[a-zA-Z0-9_-]{1,64})?$'
    or jsonb_typeof(p_snapshot) is distinct from 'object'
    or octet_length(p_snapshot::text) > 65536
    or p_snapshot->'version' is distinct from '1'::jsonb
    or jsonb_typeof(p_snapshot->'name') is distinct from 'string'
    or char_length(btrim(p_snapshot->>'name')) not between 1 and 60
    or p_description is null or char_length(p_description) > 280
    or p_snapshot - array['version','presetId','name','overrides','background','canvas','textLayers','effects'] <> '{}'::jsonb
    or not exists (select from mango_private.community_presets where id = p_snapshot->>'presetId')
    or jsonb_typeof(p_snapshot->'canvas') is distinct from 'object'
    or (p_snapshot->'canvas') - array['layers','clockManaged','widgetLayout'] <> '{}'::jsonb
    or jsonb_typeof(layers) is distinct from 'array'
    or jsonb_typeof(p_snapshot->'textLayers') is distinct from 'array' then
    raise exception 'Invalid theme snapshot' using errcode = '22023';
  end if;
  if jsonb_array_length(layers) > 64 or jsonb_array_length(p_snapshot->'textLayers') > 8 then
    raise exception 'Invalid theme layout' using errcode = '22023';
  end if;

  if pv is null or pv = 'null'::jsonb or pv->>'type' = 'preset' then
    select picture_id into picture from mango_private.community_presets where id = p_snapshot->>'presetId';
  elsif pv->>'type' = 'image' then
    picture := pv->>'assetId';
  elsif pv->>'type' = 'slideshow' and jsonb_typeof(pv->'assetIds') = 'array' then
    if jsonb_array_length(pv->'assetIds') not between 1 and 12 or exists (
      select from jsonb_array_elements_text(pv->'assetIds') as asset(id)
      where not exists (select from mango_private.community_pictures where id = asset.id)
    ) then raise exception 'Use only bundled images' using errcode = '22023'; end if;
    picture := pv#>>'{assetIds,0}';
  end if;

  if picture is null or not exists (select from mango_private.community_pictures where id = picture)
    or exists (
      select from jsonb_array_elements(layers) as item(layer)
      where jsonb_typeof(layer) is distinct from 'object'
        or layer - array['id','type','name','x','y','width','height','rotation','opacity','locked','hidden','groupId','props'] <> '{}'::jsonb
        or jsonb_typeof(layer->'props') is distinct from 'object'
        or (layer->'props') - array['color','stroke','symbol','assetId','text','font','size','kind','config','surface','surfaceOpacity'] <> '{}'::jsonb
        or coalesce(layer->>'name','') <> ''
        or (layer->>'type' = 'image' and not exists (
          select from mango_private.community_pictures where id = layer#>>'{props,assetId}'
        ))
        or (layer->>'type' = 'text' and coalesce(layer#>>'{props,text}', '') not in ('', 'Mango'))
        or (layer->>'type' = 'widget' and (
          jsonb_typeof(layer#>'{props,config}') is distinct from 'object'
          or (layer#>'{props,config}') - array['hourCycle','seconds','face','markings','appearance'] <> '{}'::jsonb
          or coalesce(layer#>>'{props,config,hourCycle}', '24') not in ('12','24')
          or coalesce(layer#>>'{props,config,seconds}', 'false') not in ('true','false')
          or coalesce(layer#>>'{props,config,face}', 'ivory') not in ('ivory','midnight','sage','copper')
          or coalesce(layer#>>'{props,config,markings}', 'numbers') not in ('numbers','ticks','dots')
          or coalesce(layer#>>'{props,config,appearance}', 'gradient') not in ('gradient','ring','calendar')
        ))
        or (layer->>'type' <> 'widget' and layer->'props' ? 'config')
    ) or exists (
      select from jsonb_array_elements(p_snapshot->'textLayers') as item(layer)
      where coalesce(layer->>'text','') not in ('', 'Mango') or coalesce(layer->>'entryId','') <> ''
    ) or jsonb_path_exists(p_snapshot, '$.**.assetId ? (@ like_regex "^asset:")')
    then raise exception 'Only built-in images and sample widget data are accepted' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('mango-community:' || uid::text, 0));
  select * into entry from mango_private.community_themes where owner_id = uid and source_id = p_source for update;
  if entry.id is null or entry.status = 'rejected' then
    submitted_now := clock_timestamp();
    select coalesce(array_agg(times.sent_at), '{}'::timestamptz[]) into recent_submissions
      from mango_private.community_submission_limits as limits
      cross join lateral unnest(limits.submitted_at) as times(sent_at)
      where limits.owner_id = uid and times.sent_at > submitted_now - interval '720 hours';
    if cardinality(recent_submissions) >= 10 then
      raise exception 'community_monthly_limit' using errcode = 'PT429';
    end if;
    if (select count(*) from unnest(recent_submissions) as times(sent_at)
        where times.sent_at > submitted_now - interval '24 hours') >= 2 then
      raise exception 'community_daily_limit' using errcode = 'PT429';
    end if;
    if (select count(*) from mango_private.community_themes where owner_id = uid and status = 'pending') >= 10 then
      raise exception 'community_pending_limit' using errcode = 'PT429';
    end if;
    if entry.id is null and (select count(*) from mango_private.community_themes where owner_id = uid) >= 100 then
      raise exception 'community_account_limit' using errcode = 'PT429';
    end if;
    p_snapshot := jsonb_set(p_snapshot, '{name}', to_jsonb(btrim(p_snapshot->>'name')));
    if entry.id is null then
      insert into mango_private.community_themes (owner_id, source_id, snapshot, picture_id, description)
        values (uid, p_source, p_snapshot, picture, btrim(p_description)) returning * into entry;
    else
      update mango_private.community_themes set snapshot = p_snapshot, picture_id = picture, description = btrim(p_description),
        status = 'pending', reason = '', updated_at = submitted_now where id = entry.id returning * into entry;
    end if;
    insert into mango_private.community_submission_limits (owner_id, submitted_at)
      values (uid, array_append(recent_submissions, submitted_now))
      on conflict (owner_id) do update set submitted_at = excluded.submitted_at;
  end if;
  return jsonb_build_object('source', entry.source_id, 'status', entry.status, 'reason', entry.reason);
end;
$$;

create or replace function public.mango_community_mine()
returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('source', source_id, 'status', status, 'reason', reason) order by id), '[]'::jsonb)
  from mango_private.community_themes where owner_id = auth.uid();
$$;

create or replace function public.mango_community_list(p_query text, p_before bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
  with candidates as (
    select id, published_no, picture_id, snapshot->>'presetId' as preset_id, snapshot->>'name' as name
    from mango_private.community_themes
    where status = 'approved' and (p_before is null or published_no < p_before)
      and (coalesce(p_query,'') = '' or strpos(mango_private.community_search(snapshot->>'name'),
        mango_private.community_search(left(btrim(p_query), 80))) > 0)
    order by published_no desc limit 21
  ), page as (select * from candidates order by published_no desc limit 20)
  select jsonb_build_object('items', coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name,
    'presetId', preset_id, 'pictureId', picture_id) order by published_no desc), '[]'::jsonb),
    'next', case when (select count(*) from candidates) = 21 then min(published_no) end) from page;
$$;

create or replace function public.mango_community_read(p_id bigint)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('id', id, 'snapshot', snapshot, 'description', description)
  from mango_private.community_themes where status = 'approved' and id = p_id;
$$;

create or replace function public.mango_community_queue(p_status text, p_before bigint)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.mango_community_can_review() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  return (
    with candidates as (
      select id, picture_id, snapshot->>'name' as name
      from mango_private.community_themes where status = p_status and (p_before is null or id < p_before)
      order by id desc limit 21
    ), page as (select * from candidates order by id desc limit 20)
    select jsonb_build_object('items', coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name,
      'pictureId', picture_id) order by id desc), '[]'::jsonb),
      'next', case when (select count(*) from candidates) = 21 then min(id) end) from page
  );
end;
$$;

create or replace function public.mango_community_review_read(p_id bigint)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.mango_community_can_review() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  return (select jsonb_build_object('id', id, 'snapshot', snapshot, 'description', description, 'reason', reason,
    'status', status, 'updatedAt', updated_at) from mango_private.community_themes where id = p_id);
end;
$$;

create or replace function public.mango_community_decide(p_id bigint, p_updated_at timestamptz, p_status text, p_reason text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not public.mango_community_can_review() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  if p_status is null or p_status not in ('approved','rejected') or char_length(coalesce(p_reason,'')) > 280
    then raise exception 'Invalid review decision' using errcode = '22023'; end if;
  update mango_private.community_themes set status = p_status, updated_at = clock_timestamp(),
    reason = case when p_status = 'rejected' then btrim(coalesce(p_reason,'')) else '' end,
    published_no = case when p_status = 'approved' then nextval('mango_private.community_publication_seq') end
    where id = p_id and updated_at = p_updated_at
      and (status = 'pending' or (status = 'approved' and p_status = 'rejected'));
  if not found then raise exception 'Theme changed' using errcode = 'PT409'; end if;
  return true;
end;
$$;

revoke all on function mango_private.community_search(text),
  public.mango_community_can_review(), public.mango_community_submit(text, jsonb, text),
  public.mango_community_mine(), public.mango_community_list(text, bigint), public.mango_community_read(bigint),
  public.mango_community_queue(text, bigint), public.mango_community_review_read(bigint),
  public.mango_community_decide(bigint, timestamptz, text, text) from public, anon, authenticated;
grant execute on function public.mango_community_list(text, bigint), public.mango_community_read(bigint) to anon, authenticated;
grant execute on function public.mango_community_can_review(), public.mango_community_submit(text, jsonb, text),
  public.mango_community_mine(), public.mango_community_queue(text, bigint), public.mango_community_review_read(bigint),
  public.mango_community_decide(bigint, timestamptz, text, text) to authenticated;

notify pgrst, 'reload schema';
commit;
