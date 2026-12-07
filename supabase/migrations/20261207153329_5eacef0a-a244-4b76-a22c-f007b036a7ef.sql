CREATE TABLE public.enrollment_socioeconomic (
 enrollment_id uuid PRIMARY KEY REFERENCES public.enrollments(id) ON DELETE CASCADE,
 answers jsonb NOT NULL DEFAULT '{}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.enrollment_socioeconomic TO authenticated;
GRANT ALL ON public.enrollment_socioeconomic TO service_role;
ALTER TABLE public.enrollment_socioeconomic ENABLE ROW LEVEL SECURITY;
CREATE POLICY socioeconomic_staff_access ON public.enrollment_socioeconomic FOR ALL TO authenticated
 USING (EXISTS (SELECT 1 FROM public.enrollments e WHERE e.id=enrollment_id AND (public.current_active_role()='admin' OR (public.current_active_role()='operador' AND e.created_by=auth.uid()))))
 WITH CHECK (EXISTS (SELECT 1 FROM public.enrollments e WHERE e.id=enrollment_id AND (public.current_active_role()='admin' OR (public.current_active_role()='operador' AND e.created_by=auth.uid()))));
CREATE FUNCTION public.validate_socioeconomic_answers(p_answers jsonb, p_complete boolean DEFAULT false) RETURNS void LANGUAGE plpgsql SET search_path='' AS $$
DECLARE v_key text; v_value jsonb; v_limit integer; v_limits jsonb := '{"marital":5,"individualIncome":6,"familyIncome":6,"working":2,"courseWork":3,"factorFriends":3,"factorActivities":3,"factorEmployment":3,"factorAvailability":3,"occupation":8,"sector":7,"position":6,"friendsSeparate":3,"professionalSatisfaction":3,"financialSatisfaction":3,"socialSatisfaction":3,"motherEducation":6,"fatherEducation":6,"internet":2,"computer":3,"travelTime":3,"repeatedYear":3}'::jsonb;
BEGIN
 IF p_answers IS NULL OR jsonb_typeof(p_answers)<>'object' THEN RAISE EXCEPTION 'Respostas socioeconômicas inválidas'; END IF;
 FOR v_key,v_value IN SELECT * FROM jsonb_each(p_answers) LOOP
  v_limit := (v_limits->>v_key)::integer;
  IF v_limit IS NULL OR jsonb_typeof(v_value)<>'number' THEN RAISE EXCEPTION 'Resposta socioeconômica inválida'; END IF;
  IF (v_value::text)::numeric <> trunc((v_value::text)::numeric) OR (v_value::text)::numeric < 0 OR (v_value::text)::numeric >= v_limit THEN RAISE EXCEPTION 'Resposta socioeconômica inválida'; END IF;
 END LOOP;
 IF p_complete AND EXISTS(SELECT 1 FROM jsonb_object_keys(v_limits) k WHERE NOT p_answers ? k) THEN RAISE EXCEPTION 'Preencha todas as 15 questões socioeconômicas antes de concluir'; END IF;
END; $$;
CREATE FUNCTION public.validate_socioeconomic_row() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$ BEGIN
 PERFORM public.validate_socioeconomic_answers(NEW.answers,false); NEW.updated_at := now(); RETURN NEW;
END; $$;
CREATE TRIGGER validate_socioeconomic_row BEFORE INSERT OR UPDATE ON public.enrollment_socioeconomic FOR EACH ROW EXECUTE FUNCTION public.validate_socioeconomic_row();
CREATE FUNCTION public.require_socioeconomic_on_completion() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$ BEGIN
 IF NEW.status='concluida' AND OLD.status IS DISTINCT FROM 'concluida' THEN
  PERFORM public.validate_socioeconomic_answers(coalesce((SELECT answers FROM public.enrollment_socioeconomic WHERE enrollment_id=NEW.id),'{}'::jsonb),true);
 END IF;
 RETURN NEW;
END; $$;
CREATE TRIGGER require_socioeconomic_on_completion BEFORE UPDATE OF status ON public.enrollments FOR EACH ROW EXECUTE FUNCTION public.require_socioeconomic_on_completion();
CREATE FUNCTION public.save_enrollment_with_socioeconomic(p_student jsonb,p_course_id uuid,p_academic_year integer,p_is_quota boolean,p_quota_type text,p_complete boolean,p_enrollment_id uuid DEFAULT NULL) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path='' AS $$
DECLARE v_result jsonb; v_id uuid; v_answers jsonb := coalesce(p_student->'socioeconomic','{}'::jsonb);
BEGIN
 IF auth.uid() IS NULL OR coalesce(public.current_active_role(),'') NOT IN ('admin','operador') THEN RAISE EXCEPTION USING ERRCODE='42501',MESSAGE='Acesso não autorizado'; END IF;
 PERFORM public.validate_socioeconomic_answers(v_answers,p_complete);
 IF p_enrollment_id IS NULL THEN
  v_result := public.create_enrollment_transaction(p_student-'health'-'socioeconomic',p_course_id,p_academic_year,p_is_quota,p_quota_type);
 ELSE
  v_result := public.update_enrollment_transaction(p_student-'health'-'socioeconomic',p_course_id,p_academic_year,p_is_quota,p_quota_type,p_enrollment_id);
 END IF;
 v_id := (v_result->>'id')::uuid;
 INSERT INTO public.enrollment_socioeconomic(enrollment_id,answers) VALUES(v_id,v_answers) ON CONFLICT(enrollment_id) DO UPDATE SET answers=excluded.answers;
 IF p_complete AND v_result->>'status'<>'concluida' THEN v_result := public.transition_enrollment_status(v_id,'concluida'); END IF;
 RETURN v_result;
END; $$;
REVOKE ALL ON FUNCTION public.save_enrollment_with_socioeconomic(jsonb,uuid,integer,boolean,text,boolean,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.save_enrollment_with_socioeconomic(jsonb,uuid,integer,boolean,text,boolean,uuid) TO authenticated,service_role;
REVOKE ALL ON FUNCTION public.validate_socioeconomic_answers(jsonb,boolean),public.validate_socioeconomic_row(),public.require_socioeconomic_on_completion() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.validate_socioeconomic_answers(jsonb,boolean) TO authenticated,service_role;