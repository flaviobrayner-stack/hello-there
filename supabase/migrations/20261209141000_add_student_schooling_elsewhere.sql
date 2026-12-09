alter table public.students add column if not exists schooling_elsewhere text;
alter table public.students drop constraint if exists students_schooling_elsewhere_allowed;
alter table public.students add constraint students_schooling_elsewhere_allowed
  check (schooling_elsewhere is null or schooling_elsewhere in ('Não', 'Em hospital', 'Em domicílio'));
drop function if exists public.save_student_identity_details(uuid, text, text, text);
create or replace function public.save_student_identity_details(
  p_enrollment_id uuid, p_nationality text, p_country text, p_residence_number text, p_schooling_elsewhere text
) returns void language plpgsql security definer set search_path = '' as $$
declare v_role text; v_student_id uuid;
begin
  if auth.uid() is null then raise exception using errcode = '42501', message = 'authentication_required'; end if;
  select p.role into v_role from public.profiles p where p.id = auth.uid() and p.active = true;
  if v_role not in ('admin', 'operador') then raise exception using errcode = '42501', message = 'staff_access_denied'; end if;
  if p_nationality is not null and p_nationality not in ('Brasileira', 'Estrangeira') then raise exception using errcode = '22023', message = 'invalid_nationality'; end if;
  if p_schooling_elsewhere is not null and p_schooling_elsewhere not in ('Não', 'Em hospital', 'Em domicílio') then raise exception using errcode = '22023', message = 'invalid_schooling_elsewhere'; end if;
  select e.student_id into v_student_id from public.enrollments e
    where e.id = p_enrollment_id and (e.created_by = auth.uid() or v_role = 'admin')
    and e.status in ('rascunho', 'em_analise', 'concluida');
  if v_student_id is null then raise exception using errcode = '42501', message = 'enrollment_not_found_or_not_editable'; end if;
  update public.students set nationality = p_nationality,
    country = case when p_nationality = 'Brasileira' then 'Brasil' when p_nationality = 'Estrangeira' then nullif(trim(p_country), '') else null end,
    residence_number = nullif(trim(p_residence_number), ''),
    schooling_elsewhere = p_schooling_elsewhere, updated_at = now()
    where id = v_student_id;
end; $$;
revoke all on function public.save_student_identity_details(uuid, text, text, text, text) from public, anon;
grant execute on function public.save_student_identity_details(uuid, text, text, text, text) to authenticated;
