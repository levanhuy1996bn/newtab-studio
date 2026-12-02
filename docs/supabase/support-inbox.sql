begin;

alter table mango_private.support_tickets
  add column if not exists customer_revision bigint not null default 0;
alter table mango_private.support_replies
  add column if not exists author text not null default 'support' check (author in ('support', 'customer'));

create table if not exists mango_private.support_ticket_reads (
  ticket_id bigint not null references mango_private.support_tickets(id) on delete cascade,
  agent_id uuid not null references mango_private.support_agents(user_id) on delete cascade,
  last_read_revision bigint not null default 0,
  primary key (agent_id, ticket_id)
);
alter table mango_private.support_ticket_reads enable row level security;
revoke all on mango_private.support_ticket_reads from public, anon, authenticated;
create index if not exists support_ticket_reads_ticket
  on mango_private.support_ticket_reads (ticket_id);

create or replace function public.mango_support_unread_count()
returns integer language sql stable security definer set search_path = '' as $$
  select case when public.mango_support_can_manage() then (
    select count(*)::integer
    from mango_private.support_tickets t
    where t.status <> 'resolved' and not exists (
      select from mango_private.support_ticket_reads r
      where r.ticket_id = t.id and r.agent_id = auth.uid() and r.last_read_revision >= t.customer_revision
    )
  ) end;
$$;

create or replace function public.mango_support_inbox(p_queue text, p_before jsonb)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  agent uuid := auth.uid();
  before_id bigint := (p_before ->> 'id')::bigint;
  before_unread boolean := (p_before ->> 'unread')::boolean;
begin
  if not public.mango_support_can_manage() then raise exception 'Support access required' using errcode = '42501'; end if;
  if p_queue is null or p_queue not in ('active', 'resolved')
    or (p_before is not null and (before_id is null or before_unread is null)) then
    raise exception 'Invalid ticket queue or cursor' using errcode = '22023';
  end if;

  return (
    with tickets as (
      select t.id, t.code, t.subject, t.status, t.created_at,
        coalesce(r.last_read_revision, -1) < t.customer_revision as unread
      from mango_private.support_tickets t
      left join mango_private.support_ticket_reads r on r.ticket_id = t.id and r.agent_id = agent
      where (t.status = 'resolved') = (p_queue = 'resolved')
    ), candidates as (
      select * from tickets
      where before_id is null or (unread, id) < (before_unread, before_id)
      order by unread desc, id desc limit 21
    ), page as (
      select * from candidates order by unread desc, id desc limit 20
    )
    select jsonb_build_object(
      'items', coalesce(jsonb_agg(jsonb_build_object(
        'id', id, 'code', code, 'subject', subject, 'status', status,
        'createdAt', created_at, 'unread', unread
      ) order by unread desc, id desc), '[]'::jsonb),
      'next', case when (select count(*) from candidates) = 21 then (
        select jsonb_build_object('id', id::text, 'unread', unread) from page order by unread, id limit 1
      ) end,
      'unreadCount', case when p_before is null then public.mango_support_unread_count() end
    ) from page
  );
end;
$$;

create or replace function public.mango_support_open_ticket(p_id bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  ticket jsonb;
  customer_revision bigint;
begin
  if not public.mango_support_can_manage() then raise exception 'Support access required' using errcode = '42501'; end if;
  select t.customer_revision into customer_revision from mango_private.support_tickets t where t.id = p_id for update;
  if not found then return null; end if;
  ticket := public.mango_support_read(p_id);
  insert into mango_private.support_ticket_reads as r (ticket_id, agent_id, last_read_revision)
    values (p_id, auth.uid(), customer_revision)
    on conflict (agent_id, ticket_id) do update set last_read_revision = excluded.last_read_revision
    where r.last_read_revision < excluded.last_read_revision;
  return jsonb_build_object('ticket', ticket, 'unreadCount', public.mango_support_unread_count());
end;
$$;

create or replace function mango_private.support_published_replies(p_ticket_id bigint)
returns jsonb language sql stable set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'message', message, 'createdAt', created_at, 'author', author
  ) order by id), '[]'::jsonb)
  from mango_private.support_replies where ticket_id = p_ticket_id;
$$;

create or replace function public.mango_support_customer_reply(p_token text, p_publication_id uuid, p_message text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  body text := btrim(p_message);
  ticket mango_private.support_tickets;
  previous mango_private.support_replies;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{64}$' then
    raise exception 'Ticket missing' using errcode = 'PT404';
  end if;
  if p_publication_id is null or body is null or char_length(body) not between 3 and 3000 then
    raise exception 'Invalid reply' using errcode = '22023';
  end if;

  select * into ticket from mango_private.support_tickets
    where tracking_hash = sha256(convert_to(p_token, 'UTF8')) for update;
  if not found then raise exception 'Ticket missing' using errcode = 'PT404'; end if;
  select * into previous from mango_private.support_replies where publication_id = p_publication_id;
  if found then
    if (previous.ticket_id, previous.author, previous.message) is distinct from (ticket.id, 'customer', body) then
      raise exception 'Reply contents changed' using errcode = 'PT409';
    end if;
    return public.mango_support_track(p_token);
  end if;
  if ticket.status = 'resolved' then raise exception 'Ticket resolved' using errcode = 'PT422'; end if;
  if (select count(*) from mango_private.support_replies
      where ticket_id = ticket.id and author = 'customer' and created_at > statement_timestamp() - interval '1 hour') >= 10 then
    raise exception 'Reply limit reached' using errcode = 'PT429';
  end if;

  insert into mango_private.support_replies (ticket_id, publication_id, message, author)
    values (ticket.id, p_publication_id, body, 'customer');
  update mango_private.support_tickets
    set customer_revision = customer_revision + 1, updated_at = clock_timestamp()
    where id = ticket.id;
  return public.mango_support_track(p_token);
end;
$$;

revoke all on function public.mango_support_unread_count(), public.mango_support_inbox(text, jsonb),
  public.mango_support_open_ticket(bigint) from public, anon, authenticated;
grant execute on function public.mango_support_unread_count(), public.mango_support_inbox(text, jsonb),
  public.mango_support_open_ticket(bigint) to authenticated;
revoke all on function public.mango_support_customer_reply(text, uuid, text) from public, anon, authenticated;
grant execute on function public.mango_support_customer_reply(text, uuid, text) to anon, authenticated;

commit;
