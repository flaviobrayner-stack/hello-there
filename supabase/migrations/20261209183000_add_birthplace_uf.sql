alter table public.students
  add column if not exists birthplace_uf text;

update public.students
set birthplace_uf = upper(btrim(state))
where nullif(btrim(birthplace_uf), '') is null
  and nullif(btrim(state), '') is not null
  and lower(btrim(coalesce(birthplace, ''))) = lower(btrim(coalesce(city, '')));

drop function if exists public.save_student_identity_details(uuid, text, text, text, text);

create or replace function public.save_student_identity_details(
  p_enrollment_id uuid,
  p_nationality text,
  p_country text,
  p_residence_number text,
  p_schooling_elsewhere text,
  p_birthplace_uf text
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_role text;
  v_student_id uuid;
begin
  if auth.uid() is null then
    raise exception using errcode = '42501', message = 'authentication_required';
  end if;

  select p.role into v_role
  from public.profiles p
  where p.id = auth.uid() and p.active = true;

  if v_role not in ('admin', 'operador') then
    raise exception using errcode = '42501', message = 'staff_access_denied';
  end if;

  if p_nationality is not null and p_nationality not in ('Brasileira', 'Estrangeira') then
    raise exception using errcode = '22023', message = 'invalid_nationality';
  end if;

  if p_schooling_elsewhere is not null
     and p_schooling_elsewhere not in ('Não', 'Em hospital', 'Em domicílio') then
    raise exception using errcode = '22023', message = 'invalid_schooling_elsewhere';
  end if;

  if p_birthplace_uf is not null and upper(trim(p_birthplace_uf)) not in
    ('AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO') then
    raise exception using errcode = '22023', message = 'invalid_birthplace_uf';
  end if;

  select e.student_id into v_student_id
  from public.enrollments e
  where e.id = p_enrollment_id
    and (e.created_by = auth.uid() or v_role = 'admin')
    and e.status in ('rascunho', 'em_analise', 'concluida');

  if v_student_id is null then
    raise exception using errcode = '42501', message = 'enrollment_not_found_or_not_editable';
  end if;

  update public.students
  set nationality = p_nationality,
      country = case
        when p_nationality = 'Brasileira' then 'Brasil'
        when p_nationality = 'Estrangeira' then nullif(trim(p_country), '')
        else null
      end,
      residence_number = nullif(trim(p_residence_number), ''),
      schooling_elsewhere = p_schooling_elsewhere,
      birthplace_uf = nullif(upper(trim(p_birthplace_uf)), ''),
      updated_at = now()
  where id = v_student_id;
end;
$$;

revoke all on function public.save_student_identity_details(uuid, text, text, text, text, text) from public, anon;
grant execute on function public.save_student_identity_details(uuid, text, text, text, text, text) to authenticated;
