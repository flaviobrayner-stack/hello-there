import { useCallback, useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { AlertCircle, ArrowRight, CheckCircle2, ExternalLink, History, LoaderCircle, RefreshCw, Ticket } from "lucide-react";
import { createCallTicket } from "@/lib/call-tickets.functions";
import {
  callColorLabel,
  formatCallNumber,
  listRecentCallTickets,
  mergeCallTickets,
  type CallColor,
  type CallTicket,
} from "@/lib/call-tickets";

function callTime(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
}

export function CallDispatch() {
  const createCall = useServerFn(createCallTicket);
  const [current, setCurrent] = useState<CallTicket | null>(null);
  const [history, setHistory] = useState<CallTicket[]>([]);
  const [busyColor, setBusyColor] = useState<CallColor | null>(null);
  const [error, setError] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const busyRef = useRef(false);
  const retryAttemptRef = useRef<{ color: CallColor; requestId: string } | null>(null);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const rows = await listRecentCallTickets(8);
      setHistory(rows);
      setCurrent(rows[0] ?? null);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Não foi possível carregar o histórico.");
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory();
    const timer = window.setInterval(() => void loadHistory(), 60_000);
    return () => window.clearInterval(timer);
  }, [loadHistory]);

  const handleCall = async (color: CallColor) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusyColor(color);
    setError("");
    const previousAttempt = retryAttemptRef.current;
    const attempt = previousAttempt?.color === color
      ? previousAttempt
      : { color, requestId: window.crypto.randomUUID() };
    retryAttemptRef.current = attempt;
    try {
      const ticket = await createCall({ data: { color, requestId: attempt.requestId } });
      setCurrent(ticket);
      setHistory((previous) => mergeCallTickets([ticket], previous).slice(0, 8));
      retryAttemptRef.current = null;
    } catch (callError) {
      setError(callError instanceof Error
        ? `${callError.message} Nenhuma nova senha foi confirmada nesta tela.`
        : "Não foi possível confirmar a chamada. Tente novamente.");
    } finally {
      busyRef.current = false;
      setBusyColor(null);
    }
  };

  const openPanel = () => {
    const opened = window.open(`${window.location.origin}/painel-chamada`, "_blank", "noopener,noreferrer");
    if (!opened) setError("O navegador bloqueou a nova aba. Permita pop-ups para abrir o painel de chamada.");
  };

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold text-muted-foreground">Atendimento presencial</p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-card-foreground sm:text-3xl">Chamada de Matrículas</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              As fichas branca e verde têm sequências independentes, que reiniciam automaticamente a cada dia. A senha só aparece como confirmada depois da gravação no banco.
            </p>
          </div>
          <button
            type="button"
            onClick={openPanel}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-bold text-primary-foreground transition hover:opacity-90"
          >
            <ExternalLink size={18} /> Abrir painel de chamada
          </button>
        </div>
      </section>

      {error && (
        <div role="alert" className="flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div><p className="font-bold">Chamada não confirmada</p><p className="mt-1">{error}</p></div>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {(["branca", "verde"] as CallColor[]).map((color) => {
          const green = color === "verde";
          const busy = busyColor === color;
          return (
            <button
              key={color}
              type="button"
              disabled={busyColor !== null}
              onClick={() => void handleCall(color)}
              aria-label={`Chamar próxima ${callColorLabel(color).toLowerCase()}`}
              className={`group flex min-h-56 flex-col items-center justify-center rounded-3xl border-2 p-7 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:min-h-64 ${
                green
                  ? "border-call-green bg-call-green text-call-green-foreground"
                  : "border-slate-300 bg-white text-slate-900"
              }`}
            >
              {busy ? <LoaderCircle size={42} className="animate-spin" /> : <Ticket size={44} strokeWidth={1.6} />}
              <span className="mt-5 text-2xl font-black tracking-tight sm:text-3xl">{callColorLabel(color)}</span>
              <span className="mt-2 text-sm font-semibold opacity-80">
                {busy ? "Gerando e confirmando…" : "Gerar próxima senha"}
              </span>
              <span className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest opacity-75">
                Chamar agora <ArrowRight size={15} />
              </span>
            </button>
          );
        })}
      </div>

      <section aria-live="polite" className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-7">
        {current ? (
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-call-success/10 text-call-success"><CheckCircle2 size={27} /></span>
              <div>
                <p className="text-sm font-semibold text-call-success">Chamada confirmada</p>
                <p className="mt-1 text-xl font-black text-card-foreground">{callColorLabel(current.color)}</p>
                <p className="mt-1 text-xs text-muted-foreground">{callTime(current.called_at)}</p>
              </div>
            </div>
            <p data-testid="confirmed-call-number" className="font-mono text-6xl font-black tracking-tight text-card-foreground sm:text-7xl">
              {formatCallNumber(current.number)}
            </p>
          </div>
        ) : (
          <p className="py-4 text-center text-sm text-muted-foreground">Nenhuma chamada registrada. Escolha uma ficha para começar.</p>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="inline-flex items-center gap-2 text-sm font-bold text-card-foreground"><History size={17} /> Histórico recente</h3>
          <button type="button" onClick={() => void loadHistory()} disabled={loadingHistory} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs font-semibold text-card-foreground hover:bg-accent disabled:opacity-60">
            <RefreshCw size={14} className={loadingHistory ? "animate-spin" : ""} /> Atualizar
          </button>
        </div>
        {history.length ? (
          <ol className="divide-y divide-border">
            {history.map((ticket) => (
              <li key={ticket.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <span className="font-semibold text-card-foreground">{callColorLabel(ticket.color)}</span>
                <span className="font-mono text-lg font-black text-card-foreground">{formatCallNumber(ticket.number)}</span>
                <span className="text-right text-xs text-muted-foreground">{callTime(ticket.called_at)}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="py-3 text-sm text-muted-foreground">{loadingHistory ? "Carregando histórico…" : "O histórico ainda está vazio."}</p>
        )}
      </section>
    </div>
  );
}
