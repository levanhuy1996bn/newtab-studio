-- Apply after theme-community.sql.
begin;

create table if not exists mango_private.community_theme_reports (
  id bigint generated always as identity primary key,
  theme_id bigint not null references mango_private.community_themes(id) on delete cascade,
  reporter_id uuid not null references auth.users(id) on delete cascade,
  publication_no bigint not null,
  reason text not null check (reason in ('spam','abuse','privacy','copyright','other')),
  details text not null check (char_length(details) <= 280),
  status text not null default 'pending' check (status in ('pending','dismissed','removed')),
  created_at timestamptz not null default statement_timestamp(),
  resolved_at timestamptz,
  unique (theme_id, reporter_id),
  check ((status = 'pending') = (resolved_at is null))
);

alter table mango_private.community_theme_reports enable row level security;
revoke all on mango_private.community_theme_reports from public, anon, authenticated;
create index if not exists community_theme_reports_queue on mango_private.community_theme_reports(status, id);
create index if not exists community_theme_reports_publication on mango_private.community_theme_reports(theme_id, publication_no)
  where status = 'pending';

create or replace function public.mango_community_report(p_theme_id bigint, p_reason text, p_details text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  publication bigint;
begin
  if uid is null or not exists (
    select from auth.identities where user_id = uid and provider = 'google'
  ) then raise exception 'Google sign-in required' using errcode = '42501'; end if;
  if p_reason is null or p_reason not in ('spam','abuse','privacy','copyright','other')
    or char_length(coalesce(p_details,'')) > 280 then
    raise exception 'Invalid report' using errcode = '22023';
  end if;

  -- Follow the same lock order as moderation so a removed publication cannot receive a late report.
  select published_no into publication
    from mango_private.community_themes where id = p_theme_id and status = 'approved' for update;
  if not found then return jsonb_build_object('status','unavailable'); end if;
  insert into mango_private.community_theme_reports (theme_id, reporter_id, publication_no, reason, details)
    values (p_theme_id, uid, publication, p_reason, btrim(coalesce(p_details,'')))
    on conflict (theme_id, reporter_id) do nothing;
  return jsonb_build_object('status', case when found then 'submitted' else 'duplicate' end);
end;
$$;

create or replace function public.mango_community_report_queue(p_queue text, p_before bigint)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.mango_community_can_review() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  return (
    with candidates as (
      select report.id, report.theme_id, report.publication_no, report.reason, report.status,
        theme.picture_id, theme.snapshot->>'name' as name
      from mango_private.community_theme_reports as report
      join mango_private.community_themes as theme on theme.id = report.theme_id
      where (p_before is null or report.id < p_before)
        and ((p_queue = 'pending' and report.status = 'pending')
          or (p_queue = 'processed' and report.status in ('dismissed','removed')))
      order by report.id desc limit 21
    ), page as (select * from candidates order by id desc limit 20)
    select jsonb_build_object('items', coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'themeId', theme_id, 'publication', publication_no, 'name', name,
      'pictureId', picture_id, 'reason', reason, 'status', status
    ) order by id desc), '[]'::jsonb),
    'next', case when (select count(*) from candidates) = 21 then min(id) end) from page
  );
end;
$$;

create or replace function public.mango_community_report_read(p_id bigint)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.mango_community_can_review() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  return (
    select jsonb_build_object('id', report.id, 'themeId', report.theme_id, 'publication', report.publication_no,
      'status', report.status, 'reason', report.reason, 'details', report.details, 'createdAt', report.created_at,
      'snapshot', theme.snapshot, 'description', theme.description,
      'canRemove', theme.status = 'approved' and theme.published_no = report.publication_no)
    from mango_private.community_theme_reports as report
    join mango_private.community_themes as theme on theme.id = report.theme_id
    where report.id = p_id
  );
end;
$$;

create or replace function public.mango_community_report_decide(p_id bigint, p_decision text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  target_theme_id bigint;
  report mango_private.community_theme_reports;
  resolved timestamptz;
begin
  if not public.mango_community_can_review() then raise exception 'Reviewer required' using errcode = '42501'; end if;
  if p_decision is null or p_decision not in ('dismiss','remove')
    then raise exception 'Invalid report decision' using errcode = '22023'; end if;
  select theme_id into target_theme_id from mango_private.community_theme_reports where id = p_id;
  -- Lock the theme before reports. This serializes changes to its publication and report state.
  perform 1 from mango_private.community_themes where id = target_theme_id for update;
  select * into report from mango_private.community_theme_reports where id = p_id and status = 'pending' for update;
  if not found then raise exception 'Report changed' using errcode = 'PT409'; end if;

  resolved := clock_timestamp();
  if p_decision = 'remove' then
    update mango_private.community_themes
      set status = 'rejected', reason = '', published_no = null, updated_at = resolved
      where id = report.theme_id and status = 'approved' and published_no = report.publication_no;
    if not found then raise exception 'Publication changed' using errcode = 'PT409'; end if;
    update mango_private.community_theme_reports
      set status = 'removed', resolved_at = resolved
      where theme_id = report.theme_id and publication_no = report.publication_no and status = 'pending';
  else
    update mango_private.community_theme_reports
      set status = 'dismissed', resolved_at = resolved where id = report.id;
  end if;
  return true;
end;
$$;

revoke all on function public.mango_community_report(bigint, text, text),
  public.mango_community_report_queue(text, bigint), public.mango_community_report_read(bigint),
  public.mango_community_report_decide(bigint, text) from public, anon, authenticated;
grant execute on function public.mango_community_report(bigint, text, text),
  public.mango_community_report_queue(text, bigint), public.mango_community_report_read(bigint),
  public.mango_community_report_decide(bigint, text) to authenticated;

notify pgrst, 'reload schema';
commit;
