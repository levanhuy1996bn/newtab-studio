begin;

create schema if not exists mango_private;
revoke all on schema mango_private from public, anon, authenticated;

create table if not exists mango_private.support_agents (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists mango_private.support_tickets (
  id bigint generated always as identity primary key,
  request_id uuid not null unique,
  code text not null unique check (code ~ '^MNG-[0-9A-F]{12}$'),
  email text not null check (char_length(email) between 3 and 254),
  subject text not null check (char_length(subject) between 3 and 120),
  message text not null check (char_length(message) between 10 and 3000),
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  internal_note text not null default '' check (char_length(internal_note) <= 1500),
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp()
);

alter table mango_private.support_agents enable row level security;
alter table mango_private.support_tickets enable row level security;
revoke all on mango_private.support_agents, mango_private.support_tickets from public, anon, authenticated;

create index if not exists support_tickets_inbox on mango_private.support_tickets ((status = 'resolved'), id desc);
create index if not exists support_tickets_created_at on mango_private.support_tickets (created_at);
create index if not exists support_tickets_email_recent on mango_private.support_tickets (email, created_at);

alter table mango_private.support_tickets add column if not exists tracking_hash bytea;
create unique index if not exists support_tickets_tracking on mango_private.support_tickets (tracking_hash)
  where tracking_hash is not null;

create table if not exists mango_private.support_replies (
  id bigint generated always as identity primary key,
  ticket_id bigint not null references mango_private.support_tickets(id) on delete cascade,
  publication_id uuid not null unique,
  message text not null check (char_length(message) between 3 and 3000),
  created_at timestamptz not null default clock_timestamp()
);
alter table mango_private.support_replies
  add column if not exists author text not null default 'support' check (author in ('support', 'customer'));
alter table mango_private.support_replies enable row level security;
revoke all on mango_private.support_replies from public, anon, authenticated;
create index if not exists support_replies_ticket on mango_private.support_replies (ticket_id, id);

create or replace function mango_private.support_submit(
  p_request_id uuid, p_email text, p_subject text, p_message text, p_tracking_token text
)
returns text language plpgsql security definer set search_path = '' as $$
declare
  sender text := lower(btrim(p_email));
  subject_line text := btrim(p_subject);
  body text := btrim(p_message);
  token_hash bytea := sha256(convert_to(p_tracking_token, 'UTF8'));
  ticket mango_private.support_tickets;
begin
  if p_request_id is null
    or sender is null or char_length(sender) > 254 or sender !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
    or subject_line is null or char_length(subject_line) not between 3 and 120
    or body is null or char_length(body) not between 10 and 3000
    or (p_tracking_token is not null and p_tracking_token !~ '^[0-9a-f]{64}$') then
    raise exception 'Invalid ticket fields' using errcode = '22023';
  end if;

  -- Serialize the short submit transaction so retries and limits also work across tabs.
  perform pg_advisory_xact_lock(584962, 1);
  select * into ticket from mango_private.support_tickets where request_id = p_request_id;
  if found then
    if (ticket.email, ticket.subject, ticket.message, ticket.tracking_hash)
        is distinct from (sender, subject_line, body, token_hash) then
      raise exception 'Request contents changed' using errcode = 'PT409';
    end if;
    return ticket.code;
  end if;

  if (select count(*) from mango_private.support_tickets
      where email = sender and created_at > statement_timestamp() - interval '1 hour') >= 3
    or (select count(*) from mango_private.support_tickets
      where created_at > statement_timestamp() - interval '1 day') >= 500 then
    raise exception 'Ticket submission limit reached' using errcode = 'PT429';
  end if;

  insert into mango_private.support_tickets (request_id, code, email, subject, message, tracking_hash)
    values (p_request_id, 'MNG-' || upper(left(replace(gen_random_uuid()::text, '-', ''), 12)), sender, subject_line, body, token_hash)
    returning * into ticket;
  return ticket.code;
end;
$$;

create or replace function public.mango_support_submit(
  p_request_id uuid, p_email text, p_subject text, p_message text
)
returns text language sql security definer set search_path = '' as $$
  select mango_private.support_submit(p_request_id, p_email, p_subject, p_message, null);
$$;

create or replace function public.mango_support_submit_tracked(
  p_request_id uuid, p_email text, p_subject text, p_message text, p_tracking_token text
)
returns text language plpgsql security definer set search_path = '' as $$
begin
  if p_tracking_token is null then raise exception 'Tracking token required' using errcode = '22023'; end if;
  return mango_private.support_submit(p_request_id, p_email, p_subject, p_message, p_tracking_token);
end;
$$;

create or replace function mango_private.support_published_replies(p_ticket_id bigint)
returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', id, 'message', message, 'createdAt', created_at, 'author', author)
    order by id), '[]'::jsonb)
  from mango_private.support_replies where ticket_id = p_ticket_id;
$$;

create or replace function public.mango_support_track(p_token text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'code', code, 'subject', subject, 'message', message, 'status', status,
    'createdAt', created_at, 'replies', mango_private.support_published_replies(id)
  ) from mango_private.support_tickets
  where p_token ~ '^[0-9a-f]{64}$' and tracking_hash = sha256(convert_to(p_token, 'UTF8'));
$$;

create or replace function public.mango_support_can_manage()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select from mango_private.support_agents where user_id = auth.uid());
$$;

create or replace function public.mango_support_list(p_queue text, p_before bigint)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.mango_support_can_manage() then raise exception 'Support access required' using errcode = '42501'; end if;
  if p_queue is null or p_queue not in ('active', 'resolved') then
    raise exception 'Invalid ticket queue' using errcode = '22023';
  end if;

  return (
    with candidates as (
      select id, code, subject, status, created_at
      from mango_private.support_tickets
      where (status = 'resolved') = (p_queue = 'resolved') and (p_before is null or id < p_before)
      order by id desc limit 21
    ), page as (select * from candidates order by id desc limit 20)
    select jsonb_build_object('items', coalesce(jsonb_agg(jsonb_build_object(
      'id', id, 'code', code, 'subject', subject, 'status', status, 'createdAt', created_at
    ) order by id desc), '[]'::jsonb),
    'next', case when (select count(*) from candidates) = 21 then min(id) end)
    from page
  );
end;
$$;

create or replace function public.mango_support_read(p_id bigint)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.mango_support_can_manage() then raise exception 'Support access required' using errcode = '42501'; end if;
  return (
    select jsonb_build_object(
      'id', id, 'code', code, 'email', email, 'subject', subject, 'message', message,
      'status', status, 'internalNote', internal_note, 'createdAt', created_at, 'updatedAt', updated_at,
      'hasTrackingLink', tracking_hash is not null, 'replies', mango_private.support_published_replies(id)
    ) from mango_private.support_tickets where id = p_id
  );
end;
$$;

create or replace function public.mango_support_update(
  p_id bigint, p_updated_at timestamptz, p_status text, p_note text
)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  if not public.mango_support_can_manage() then raise exception 'Support access required' using errcode = '42501'; end if;
  if p_status is null or p_status not in ('open', 'in_progress', 'resolved')
    or p_note is null or char_length(p_note) > 1500 then
    raise exception 'Invalid ticket update' using errcode = '22023';
  end if;

  update mango_private.support_tickets
    set status = p_status, internal_note = btrim(p_note), updated_at = clock_timestamp()
    where id = p_id and updated_at = p_updated_at;
  if not found then raise exception 'Ticket changed' using errcode = 'PT409'; end if;
  return public.mango_support_read(p_id);
end;
$$;

create or replace function public.mango_support_reply(
  p_id bigint, p_updated_at timestamptz, p_publication_id uuid, p_message text
)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  body text := btrim(p_message);
  revision timestamptz;
  published mango_private.support_replies;
begin
  if not public.mango_support_can_manage() then raise exception 'Support access required' using errcode = '42501'; end if;
  if p_publication_id is null or body is null or char_length(body) not between 3 and 3000 then
    raise exception 'Invalid reply' using errcode = '22023';
  end if;

  select updated_at into revision from mango_private.support_tickets where id = p_id for update;
  if not found then raise exception 'Ticket missing' using errcode = 'PT409'; end if;
  if not exists (select from mango_private.support_tickets where id = p_id and tracking_hash is not null) then
    raise exception 'Tracking link missing' using errcode = '22023';
  end if;

  select * into published from mango_private.support_replies where publication_id = p_publication_id;
  if found then
    if (published.ticket_id, published.message) is distinct from (p_id, body) then
      raise exception 'Reply contents changed' using errcode = 'PT409';
    end if;
    return public.mango_support_read(p_id);
  end if;
  if revision is distinct from p_updated_at then raise exception 'Ticket changed' using errcode = 'PT409'; end if;

  insert into mango_private.support_replies (ticket_id, publication_id, message)
    values (p_id, p_publication_id, body);
  update mango_private.support_tickets set updated_at = clock_timestamp() where id = p_id;
  return public.mango_support_read(p_id);
end;
$$;

revoke all on function mango_private.support_submit(uuid, text, text, text, text),
  mango_private.support_published_replies(bigint) from public, anon, authenticated;
revoke all on function public.mango_support_submit(uuid, text, text, text),
  public.mango_support_submit_tracked(uuid, text, text, text, text), public.mango_support_track(text),
  public.mango_support_reply(bigint, timestamptz, uuid, text),
  public.mango_support_can_manage(), public.mango_support_list(text, bigint),
  public.mango_support_read(bigint), public.mango_support_update(bigint, timestamptz, text, text)
  from public, anon, authenticated;
grant execute on function public.mango_support_submit_tracked(uuid, text, text, text, text) to service_role;
grant execute on function public.mango_support_track(text) to anon, authenticated;
grant execute on function public.mango_support_can_manage(), public.mango_support_list(text, bigint),
  public.mango_support_reply(bigint, timestamptz, uuid, text),
  public.mango_support_read(bigint), public.mango_support_update(bigint, timestamptz, text, text) to authenticated;

commit;
