CREATE OR REPLACE FUNCTION public.save_enrollment_with_socioeconomic(
  p_student jsonb,
  p_course_id uuid,
  p_academic_year integer,
  p_is_quota boolean,
  p_quota_type text,
  p_complete boolean,
  p_enrollment_id uuid DEFAULT NULL::uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
  v_result jsonb;
  v_id uuid;
  v_answers jsonb := coalesce(p_student->'socioeconomic', '{}'::jsonb);
BEGIN
  IF auth.uid() IS NULL OR coalesce(public.current_active_role(), '') NOT IN ('admin', 'operador') THEN
    RAISE EXCEPTION USING ERRCODE = '42501', MESSAGE = 'Acesso não autorizado';
  END IF;

  PERFORM public.validate_socioeconomic_answers(v_answers, p_complete);

  -- Preserve health data: the SECURITY DEFINER create/update RPCs persist it
  -- to health_records under their existing authorization checks.
  IF p_enrollment_id IS NULL THEN
    v_result := public.create_enrollment_transaction(
      p_student - 'socioeconomic',
      p_course_id, p_academic_year, p_is_quota, p_quota_type
    );
  ELSE
    v_result := public.update_enrollment_transaction(
      p_student - 'socioeconomic',
      p_course_id, p_academic_year, p_is_quota, p_quota_type, p_enrollment_id
    );
  END IF;

  v_id := (v_result->>'id')::uuid;

  INSERT INTO public.enrollment_socioeconomic(enrollment_id, answers)
  VALUES (v_id, v_answers)
  ON CONFLICT (enrollment_id) DO UPDATE SET answers = excluded.answers;

  IF p_complete AND v_result->>'status' <> 'concluida' THEN
    v_result := public.transition_enrollment_status(v_id, 'concluida');
  END IF;

  RETURN v_result;
END;
$function$;
