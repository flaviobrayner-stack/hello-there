import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CallDispatch } from "./call-dispatch";
import { createCallTicket } from "@/lib/call-tickets.functions";
import { listRecentCallTickets, type CallTicket } from "@/lib/call-tickets";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/call-tickets.functions", () => ({ createCallTicket: vi.fn() }));
vi.mock("@/lib/call-tickets", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/call-tickets")>();
  return { ...actual, listRecentCallTickets: vi.fn() };
});

const confirmed: CallTicket = { id: "f1", number: 1, color: "branca", called_at: "2026-12-11T12:00:00Z" };

describe("Tela de atendimento", () => {
  beforeEach(() => {
    vi.mocked(listRecentCallTickets).mockResolvedValue([]);
    vi.mocked(createCallTicket).mockReset();
    Object.defineProperty(window, "crypto", { configurable: true, value: { randomUUID: vi.fn()
      .mockReturnValueOnce("00000000-0000-4000-8000-000000000001")
      .mockReturnValueOnce("00000000-0000-4000-8000-000000000002") } });
  });

  it("bloqueia clique duplo e confirma somente a senha retornada pelo servidor", async () => {
    let resolveCall: ((value: CallTicket) => void) | undefined;
    vi.mocked(createCallTicket).mockReturnValue(new Promise((resolve) => { resolveCall = resolve; }));
    render(<CallDispatch />);
    const button = await screen.findByRole("button", { name: "Chamar próxima ficha branca" });
    fireEvent.click(button);
    fireEvent.click(button);
    expect(createCallTicket).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId("confirmed-call-number")).not.toBeInTheDocument();
    resolveCall?.(confirmed);
    expect(await screen.findByTestId("confirmed-call-number")).toHaveTextContent("001");
    expect(screen.getByText("FICHA BRANCA", { selector: "p" })).toBeInTheDocument();
  });

  it("mantém a tela sem sucesso falso em erro e repete a mesma tentativa idempotente", async () => {
    vi.mocked(createCallTicket).mockRejectedValueOnce(new Error("Falha de rede")).mockResolvedValueOnce(confirmed);
    render(<CallDispatch />);
    const button = await screen.findByRole("button", { name: "Chamar próxima ficha branca" });
    fireEvent.click(button);
    expect(await screen.findByRole("alert")).toHaveTextContent("Nenhuma nova senha foi confirmada");
    expect(screen.queryByTestId("confirmed-call-number")).not.toBeInTheDocument();
    fireEvent.click(button);
    await waitFor(() => expect(createCallTicket).toHaveBeenCalledTimes(2));
    const first = vi.mocked(createCallTicket).mock.calls[0]?.[0];
    const second = vi.mocked(createCallTicket).mock.calls[1]?.[0];
    expect(second).toEqual(first);
    expect(await screen.findByTestId("confirmed-call-number")).toHaveTextContent("001");
  });

  it("abre o painel público em outra aba", async () => {
    const open = vi.fn().mockReturnValue({});
    vi.stubGlobal("open", open);
    render(<CallDispatch />);
    fireEvent.click(await screen.findByRole("button", { name: "Abrir painel de chamada" }));
    expect(open).toHaveBeenCalledWith(`${window.location.origin}/painel-chamada`, "_blank", "noopener,noreferrer");
  });
});
