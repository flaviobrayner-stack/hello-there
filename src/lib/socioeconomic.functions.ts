import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { socioeconomicSchema, missingSocioeconomic } from "./socioeconomic";
import type { Database } from "@/integrations/supabase/types";

const saveSchema = z.object({
  p_student: z.record(z.unknown()),
  p_course_id: z.string().uuid(),
  p_academic_year: z.number().int().min(2020).max(2100),
  p_is_quota: z.boolean(),
  p_quota_type: z.string().nullable(),
  p_complete: z.boolean(),
  p_enrollment_id: z.string().uuid().optional(),
}).superRefine((input, ctx) => {
  const answers = socioeconomicSchema.safeParse(input.p_student['socioeconomic'] ?? {});
  if (!answers.success || (input.p_complete && missingSocioeconomic(answers.data).length > 0)) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Preencha corretamente todas as questões socioeconômicas antes de concluir." });
  }
});
export const saveEnrollmentWithSocioeconomic = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(saveSchema)
  .handler(async ({ data, context }) => {
    const { data: result, error } = await context.supabase.rpc("save_enrollment_with_socioeconomic", {
      p_course_id: data.p_course_id,
      p_academic_year: data.p_academic_year,
      p_is_quota: data.p_is_quota,
      // Generated RPC types omit SQL nullability; PostgreSQL accepts null for non-quota enrollments.
      p_quota_type: data.p_quota_type as Database["public"]["Functions"]["save_enrollment_with_socioeconomic"]["Args"]["p_quota_type"],
      p_complete: data.p_complete,
      p_student: JSON.parse(JSON.stringify(data.p_student)),
      ...(data.p_enrollment_id ? { p_enrollment_id: data.p_enrollment_id } : {}),
    });
    if (error) throw new Error(error.message);
    const parsed = z.object({ id: z.string().uuid(), protocol: z.string(), status: z.string(), academic_year: z.number().optional() }).parse(result);
    return { ...parsed, academic_year: parsed.academic_year ?? data.p_academic_year };
  });
