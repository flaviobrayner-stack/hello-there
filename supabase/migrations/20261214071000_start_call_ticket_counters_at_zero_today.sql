-- The rollout itself starts both counters at zero for the current Recife day.
-- Existing historical call rows are intentionally retained.
update public.call_ticket_sequences
set last_number = 0,
    sequence_date = (now() at time zone 'America/Recife')::date
where color in ('branca', 'verde')
  and sequence_date = (now() at time zone 'America/Recife')::date;
