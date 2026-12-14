import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { parseCallTicket, type CallColor, type CallTicket } from "./call-tickets";

interface CreateCallInput {
  color: CallColor;
  requestId: string;
}

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const createCallTicket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: CreateCallInput) => {
    if ((input.color !== "branca" && input.color !== "verde") || !UUID_PATTERN.test(input.requestId)) {
      throw new Error("Dados da chamada inválidos.");
    }
    return input;
  })
  .handler(async ({ data, context }): Promise<CallTicket> => {
    const { data: profile, error: profileError } = await context.supabase
      .from("profiles")
      .select("role,active")
      .eq("id", context.userId)
      .maybeSingle();

    if (profileError) throw new Error("Não foi possível validar seu acesso. Tente novamente.");
    if (!profile?.active || (profile.role !== "admin" && profile.role !== "operador")) {
      throw new Error("Somente administradores e operadores ativos podem gerar chamadas.");
    }

    // The database function is executable only by service_role. The caller's
    // active staff profile was verified above through the authenticated client.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: ticket, error } = await supabaseAdmin.rpc("create_call_ticket", {
      p_color: data.color,
      p_request_id: data.requestId,
    });
    if (error) throw new Error("O banco não confirmou a chamada. Tente novamente sem trocar de tela.");
    const parsed = parseCallTicket(ticket);
    if (!parsed) throw new Error("O banco retornou uma confirmação de chamada inválida.");
    return parsed;
  });
