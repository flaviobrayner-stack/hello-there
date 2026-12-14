export type CallColor = "branca" | "verde";

export interface CallTicket {
  id: string;
  number: number;
  color: CallColor;
  called_at: string;
}

const SUPABASE_URL = (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) || "https://oreeyfyidnhpkwnxubpw.supabase.co";
const SUPABASE_KEY = (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) || "sb_publishable_r9HALBJWZKnLe_vy060umg_B9s7JKwA";

export function parseCallTicket(value: unknown): CallTicket | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (
    typeof row["id"] !== "string" ||
    typeof row["number"] !== "number" ||
    !Number.isSafeInteger(row["number"]) ||
    row["number"] <= 0 ||
    (row["color"] !== "branca" && row["color"] !== "verde") ||
    typeof row["called_at"] !== "string"
  ) return null;
  return {
    id: row["id"],
    number: row["number"],
    color: row["color"],
    called_at: row["called_at"],
  };
}

export function callTicketDateKey(value = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Recife",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function isCallTicketFromToday(ticket: Pick<CallTicket, "called_at">, now = new Date()): boolean {
  return callTicketDateKey(new Date(ticket.called_at)) === callTicketDateKey(now);
}

export function formatCallNumber(value: number): string {
  return String(value).padStart(3, "0");
}

export function callColorLabel(color: CallColor): string {
  return color === "branca" ? "FICHA BRANCA" : "FICHA VERDE";
}

const SPOKEN_DIGITS = ["zero", "um", "dois", "três", "quatro", "cinco", "seis", "sete", "oito", "nove"];

export function spokenCallNumber(value: number): string {
  return formatCallNumber(value).split("").map((digit) => SPOKEN_DIGITS[Number(digit)]).join(" ");
}

export function callAnnouncement(ticket: Pick<CallTicket, "color" | "number">): string {
  return `Ficha ${ticket.color}, número ${spokenCallNumber(ticket.number)}.`;
}

export function mergeCallTickets(...groups: CallTicket[][]): CallTicket[] {
  const byId = new Map<string, CallTicket>();
  groups.flat().forEach((ticket) => byId.set(ticket.id, ticket));
  // Different colors have independent counters; chronological time, not ticket
  // number, determines which call is currently displayed.
  return [...byId.values()].sort((a, b) => new Date(b.called_at).getTime() - new Date(a.called_at).getTime());
}

/** Public, bounded read: only call number, color and time are returned. */
export async function listRecentCallTickets(limit = 8): Promise<CallTicket[]> {
  const safeLimit = Math.max(1, Math.min(50, Math.trunc(limit)));
  const today = callTicketDateKey();
  // Recife uses UTC-03:00; the database stores timestamptz in UTC.
  const dayStart = new Date(`${today}T00:00:00-03:00`).toISOString();
  const path = `/rest/v1/call_tickets?select=id,number,color,called_at&called_at=gte.${encodeURIComponent(dayStart)}&order=called_at.desc&limit=${safeLimit}`;
  let response: Response;
  try {
    response = await fetch(`${SUPABASE_URL.replace(/\/$/, "")}${path}`, {
      cache: "no-store",
      headers: { apikey: SUPABASE_KEY },
    });
  } catch {
    throw new Error("Sem conexão com o serviço de chamadas.");
  }
  const body = await response.text();
  let data: unknown = null;
  try { data = body ? JSON.parse(body) : null; } catch { data = null; }
  if (!response.ok) {
    const message = data && typeof data === "object" && "message" in data ? String(data.message) : "";
    throw new Error(message || `Não foi possível consultar as chamadas (${response.status}).`);
  }
  if (!Array.isArray(data)) throw new Error("O serviço retornou um histórico de chamadas inválido.");
  return data.map(parseCallTicket).filter((ticket): ticket is CallTicket => ticket !== null);
}
