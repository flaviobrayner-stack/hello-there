-- Separate, independent counters for white and green enrollment tickets.
-- Preserve call history while renumbering each color in its own chronological sequence.
alter table public.call_tickets drop constraint if exists call_tickets_number_key;

with ranked as (
  select id, row_number() over (partition by color order by called_at asc, id asc) as new_number
  from public.call_tickets
)
update public.call_tickets as tickets
set number = ranked.new_number
from ranked
where tickets.id = ranked.id
  and tickets.number <> ranked.new_number;

alter table public.call_tickets
  add constraint call_tickets_color_number_key unique (color, number);

create table public.call_ticket_sequences (
  color text primary key,
  last_number bigint not null default 0,
  constraint call_ticket_sequences_color_valid check (color in ('branca', 'verde')),
  constraint call_ticket_sequences_nonnegative check (last_number >= 0)
);
alter table public.call_ticket_sequences enable row level security;
grant all on public.call_ticket_sequences to service_role;
insert into public.call_ticket_sequences (color, last_number)
select colors.color, coalesce(max(tickets.number), 0)
from (values ('branca'::text), ('verde'::text)) as colors(color)
left join public.call_tickets as tickets on tickets.color = colors.color
group by colors.color;

create or replace function public.create_call_ticket(p_color text, p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_role text;
  v_next_number bigint;
  v_ticket public.call_tickets%rowtype;
begin
  if coalesce(auth.jwt() ->> 'role', '') <> 'service_role' then
    if auth.uid() is null then
      raise exception using errcode = '42501', message = 'authentication_required';
    end if;

    select p.role into v_role
    from public.profiles p
    where p.id = auth.uid() and p.active = true;

    if v_role is null or v_role not in ('admin', 'operador') then
      raise exception using errcode = '42501', message = 'staff_access_denied';
    end if;
  end if;

  if p_color not in ('branca', 'verde') then
    raise exception using errcode = '22023', message = 'invalid_call_color';
  end if;
  if p_request_id is null then
    raise exception using errcode = '22023', message = 'request_id_required';
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_request_id::text, 0));
  select * into v_ticket from public.call_tickets where request_id = p_request_id;
  if found then
    if v_ticket.color <> p_color then
      raise exception using errcode = '22023', message = 'request_id_color_mismatch';
    end if;
    return jsonb_build_object(
      'id', v_ticket.id,
      'number', v_ticket.number,
      'color', v_ticket.color,
      'called_at', v_ticket.called_at
    );
  end if;

  update public.call_ticket_sequences
  set last_number = last_number + 1
  where color = p_color
  returning last_number into v_next_number;

  if v_next_number is null then
    raise exception using errcode = 'P0001', message = 'call_sequence_not_initialized';
  end if;

  insert into public.call_tickets (request_id, number, color)
  values (p_request_id, v_next_number, p_color)
  returning * into v_ticket;

  return jsonb_build_object(
    'id', v_ticket.id,
    'number', v_ticket.number,
    'color', v_ticket.color,
    'called_at', v_ticket.called_at
  );
end;
$function$;

revoke all on function public.create_call_ticket(text, uuid) from public, anon, authenticated;
grant execute on function public.create_call_ticket(text, uuid) to service_role;
