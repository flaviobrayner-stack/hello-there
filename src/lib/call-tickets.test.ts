import { afterEach, describe, expect, it, vi } from "vitest";
import {
  callAnnouncement,
  callTicketDateKey,
  isCallTicketFromToday,
  formatCallNumber,
  listRecentCallTickets,
  mergeCallTickets,
  parseCallTicket,
  spokenCallNumber,
  type CallTicket,
} from "./call-tickets";

const ticket = (number: number, color: "branca" | "verde" = "branca"): CallTicket => ({
  id: `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`,
  number,
  color,
  called_at: `2026-12-11T12:00:${String(number).padStart(2, "0")}Z`,
});

afterEach(() => vi.unstubAllGlobals());

describe("Chamada de matrículas", () => {
  it("mantém a sequência global formatada com pelo menos três dígitos", () => {
    expect(formatCallNumber(1)).toBe("001");
    expect(formatCallNumber(12)).toBe("012");
    expect(formatCallNumber(123)).toBe("123");
    expect(formatCallNumber(1234)).toBe("1234");
  });

  it("anuncia cada dígito em português brasileiro e a cor correta", () => {
    expect(spokenCallNumber(1)).toBe("zero zero um");
    expect(callAnnouncement(ticket(2, "verde"))).toBe("Ficha verde, número zero zero dois.");
  });

  it("ordena o histórico pelo número global e remove eventos duplicados", () => {
    const merged = mergeCallTickets([ticket(2, "verde"), ticket(1)], [ticket(2, "verde"), ticket(3)]);
    expect(merged.map((item) => item.number)).toEqual([3, 2, 1]);
  });

  it("usa o dia de Pernambuco para identificar o período da sequência", () => {
    const today = new Date("2026-12-14T15:00:00.000Z");
    expect(callTicketDateKey(today)).toBe("2026-12-14");
    expect(isCallTicketFromToday({ called_at: "2026-12-14T02:59:00.000Z" }, today)).toBe(false);
    expect(isCallTicketFromToday({ called_at: "2026-12-14T03:00:00.000Z" }, today)).toBe(true);
  });

  it("recarrega o histórico persistido sem depender de armazenamento local", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify([ticket(4, "verde")]), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const rows = await listRecentCallTickets();
    expect(rows[0]?.number).toBe(4);
    expect(fetchMock.mock.calls[0]?.[0]).toContain("called_at=gte.");
    expect(fetchMock.mock.calls[0]?.[0]).toContain("order=called_at.desc&limit=8");
    expect(new Headers(fetchMock.mock.calls[0]?.[1]?.headers).has("Authorization")).toBe(false);
  });

  it("não mostra sucesso quando a consulta ao histórico falha", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(JSON.stringify({ message: "offline" }), { status: 503 })));
    await expect(listRecentCallTickets()).rejects.toThrow("offline");
  });

  it("rejeita uma confirmação incompleta do banco", () => {
    expect(parseCallTicket({ id: "x", number: 0, color: "branca", called_at: "agora" })).toBeNull();
    expect(parseCallTicket(ticket(1))).toEqual(ticket(1));
  });
});
