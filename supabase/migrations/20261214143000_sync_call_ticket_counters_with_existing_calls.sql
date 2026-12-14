-- Keep daily counters aligned with every ticket already stored.
-- This prevents a stale sequence row from generating an existing color/day/number.
do $$
declare
  v_today date := (now() at time zone 'America/Recife')::date;
begin
  update public.call_ticket_sequences as seq
  set last_number = greatest(
        case when seq.sequence_date = v_today then coalesce(seq.last_number, 0) else 0 end,
        coalesce((
          select max(t.number)
          from public.call_tickets as t
          where t.color = seq.color
            and (t.called_at at time zone 'America/Recife')::date = v_today
        ), 0)
      ),
      sequence_date = v_today
  where seq.color in ('branca', 'verde');
end;
$$;

create or replace function public.create_call_ticket(p_color text, p_request_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_role text;
  v_next_number bigint;
  v_max_today bigint;
  v_today date := (now() at time zone 'America/Recife')::date;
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

  select coalesce(max(t.number), 0) into v_max_today
  from public.call_tickets as t
  where t.color = p_color
    and (t.called_at at time zone 'America/Recife')::date = v_today;

  -- The row update serializes concurrent calls of the same color.
  -- GREATEST also repairs any counter that fell behind existing tickets.
  update public.call_ticket_sequences as seq
  set last_number = greatest(
        case when seq.sequence_date = v_today then coalesce(seq.last_number, 0) else 0 end,
        v_max_today
      ) + 1,
      sequence_date = v_today
  where seq.color = p_color
  returning seq.last_number into v_next_number;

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
