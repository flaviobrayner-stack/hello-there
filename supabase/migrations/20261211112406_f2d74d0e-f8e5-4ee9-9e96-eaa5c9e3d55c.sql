create table public.call_ticket_sequence (
  singleton boolean not null default true primary key,
  last_number bigint not null default 0,
  constraint call_ticket_sequence_singleton check (singleton),
  constraint call_ticket_sequence_nonnegative check (last_number >= 0)
);
grant all on public.call_ticket_sequence to service_role;
alter table public.call_ticket_sequence enable row level security;
insert into public.call_ticket_sequence (singleton, last_number) values (true, 0);

create table public.call_tickets (
  id uuid not null default gen_random_uuid() primary key,
  request_id uuid not null unique,
  number bigint not null unique,
  color text not null,
  called_at timestamp with time zone not null default now(),
  constraint call_tickets_color_valid check (color in ('branca', 'verde')),
  constraint call_tickets_number_positive check (number > 0)
);
grant select on public.call_tickets to anon, authenticated;
grant all on public.call_tickets to service_role;
alter table public.call_tickets enable row level security;
create policy "Public can read call numbers without student data"
on public.call_tickets for select
to anon, authenticated
using (true);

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
  if auth.uid() is null then
    raise exception using errcode = '42501', message = 'authentication_required';
  end if;

  select p.role into v_role
  from public.profiles p
  where p.id = auth.uid() and p.active = true;

  if v_role is null or v_role not in ('admin', 'operador') then
    raise exception using errcode = '42501', message = 'staff_access_denied';
  end if;

  if p_color not in ('branca', 'verde') then
    raise exception using errcode = '22023', message = 'invalid_call_color';
  end if;
  if p_request_id is null then
    raise exception using errcode = '22023', message = 'request_id_required';
  end if;

  -- A repetição da mesma tentativa retorna a senha original, sem gerar outra.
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

  -- O bloqueio desta única linha serializa todos os atendentes e as duas cores.
  update public.call_ticket_sequence
  set last_number = last_number + 1
  where singleton = true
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

revoke all on function public.create_call_ticket(text, uuid) from public, anon;
grant execute on function public.create_call_ticket(text, uuid) to authenticated, service_role;

alter publication supabase_realtime add table public.call_tickets;