import { useCallback, useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, History, Maximize2, RefreshCw, Volume2, VolumeX, Wifi, WifiOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  callAnnouncement,
  callColorLabel,
  formatCallNumber,
  listRecentCallTickets,
  mergeCallTickets,
  parseCallTicket,
  isCallTicketFromToday,
  callTicketDateKey,
  type CallTicket,
} from "@/lib/call-tickets";

export const Route = createFileRoute("/painel-chamada")({
  head: () => ({
    meta: [
      { title: "Painel de Chamada de Matrículas — ETE Maria José Vasconcelos" },
      { name: "description", content: "Painel público de chamada de senhas de matrícula, com fichas branca e verde e anúncio em voz." },
      { property: "og:title", content: "Painel de Chamada de Matrículas — ETE Maria José Vasconcelos" },
      { property: "og:description", content: "Acompanhe a senha atual e as chamadas recentes sem dados pessoais de estudantes." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CallDisplayPanel,
});

type ConnectionState = "connecting" | "realtime" | "polling";

function speakText(text: string, onError?: () => void) {
  const synthesis = window.speechSynthesis;
  if (!synthesis || typeof SpeechSynthesisUtterance === "undefined") {
    onError?.();
    return;
  }

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "pt-BR";
  utterance.rate = 0.9;
  utterance.pitch = 1;
  utterance.volume = 1;

  // Voices may load after the page opens. Read the current list on every
  // announcement and fall back to the browser's default Brazilian Portuguese
  // language selection when no explicit voice is available yet.
  const voices = synthesis.getVoices();
  const voice = voices.find((item) => item.lang.toLowerCase() === "pt-br")
    ?? voices.find((item) => item.lang.toLowerCase().startsWith("pt"));
  if (voice) utterance.voice = voice;

  utterance.onerror = (event) => {
    if (event.error !== "canceled" && event.error !== "interrupted") onError?.();
  };

  try {
    synthesis.resume();
    synthesis.speak(utterance);
  } catch {
    onError?.();
  }
}

function CallDisplayPanel() {
  const [calls, setCalls] = useState<CallTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [connection, setConnection] = useState<ConnectionState>("connecting");
  const [soundReady, setSoundReady] = useState(false);
  const [muted, setMuted] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [speechError, setSpeechError] = useState("");
  const knownIdsRef = useRef(new Set<string>());
  const hydratedRef = useRef(false);
  const dayKeyRef = useRef(callTicketDateKey());
  const soundReadyRef = useRef(false);
  const mutedRef = useRef(false);
  const announceRef = useRef<(ticket: CallTicket) => void>(() => undefined);

  const announce = useCallback((ticket: CallTicket) => {
    if (!soundReadyRef.current || mutedRef.current || !("speechSynthesis" in window)) return;
    speakText(callAnnouncement(ticket), () => setSpeechError("O navegador não conseguiu reproduzir a voz. Confira o volume e as vozes de português instaladas no computador."));
  }, []);

  useEffect(() => { announceRef.current = announce; }, [announce]);

  const receiveCall = useCallback((value: unknown, allowAnnouncement = true) => {
    const ticket = parseCallTicket(value);
    if (!ticket || !isCallTicketFromToday(ticket) || knownIdsRef.current.has(ticket.id)) return;
    knownIdsRef.current.add(ticket.id);
    setCalls((previous) => mergeCallTickets([ticket], previous).slice(0, 8));
    if (allowAnnouncement && hydratedRef.current && soundReadyRef.current && !mutedRef.current) {
      announceRef.current(ticket);
    }
  }, []);

  const load = useCallback(async () => {
    try {
      const todayKey = callTicketDateKey();
      if (dayKeyRef.current !== todayKey) {
        dayKeyRef.current = todayKey;
        knownIdsRef.current.clear();
        hydratedRef.current = false;
        setCalls([]);
      }
      const rows = await listRecentCallTickets(8);
      if (!hydratedRef.current) {
        rows.forEach((ticket) => knownIdsRef.current.add(ticket.id));
        setCalls((previous) => mergeCallTickets(rows, previous).slice(0, 8));
        hydratedRef.current = true;
      } else {
        const unseen = rows.filter((ticket) => !knownIdsRef.current.has(ticket.id)).sort((a, b) => new Date(a.called_at).getTime() - new Date(b.called_at).getTime());
        unseen.forEach((ticket) => receiveCall(ticket, false));
        const newest = unseen.at(-1);
        if (newest && soundReadyRef.current && !mutedRef.current) announceRef.current(newest);
        if (!unseen.length) setCalls((previous) => mergeCallTickets(rows, previous).slice(0, 8));
      }
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Não foi possível atualizar as chamadas.");
    } finally {
      setLoading(false);
    }
  }, [receiveCall]);

  useEffect(() => {
    setSpeechSupported("speechSynthesis" in window && "SpeechSynthesisUtterance" in window);
    void load();
    const channel = supabase
      .channel(`call-display-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "call_tickets" }, (payload) => {
        receiveCall(payload.new);
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") setConnection("realtime");
        else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT" || status === "CLOSED") setConnection("polling");
      });
    // Reconciliation also covers a missed realtime event and is the fallback
    // when the TV/browser cannot open the websocket.
    const timer = window.setInterval(() => void load(), 15000);
    return () => {
      window.clearInterval(timer);
      void supabase.removeChannel(channel);
      window.speechSynthesis?.cancel();
    };
  }, [load, receiveCall]);

  const activateSound = () => {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window)) {
      setSpeechSupported(false);
      return;
    }
    soundReadyRef.current = true;
    mutedRef.current = false;
    setSoundReady(true);
    setMuted(false);
    setSpeechError("");
    window.speechSynthesis.cancel();
    speakText("Som do painel de chamada ativado.", () => setSpeechError("Não foi possível iniciar a voz. Verifique o volume do computador e as configurações de voz do navegador."));
  };

  const toggleMute = () => {
    const next = !mutedRef.current;
    mutedRef.current = next;
    setMuted(next);
    if (next) window.speechSynthesis?.cancel();
  };

  const openFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      setError("O navegador não permitiu abrir em tela cheia.");
    }
  };

  const current = calls[0] ?? null;
  const previous = calls.slice(1, 5);
  const green = current?.color === "verde";
  const blue = current?.color === "branca";

  return (
    <main className="min-h-screen bg-call-panel text-call-panel-foreground">
      <header className="border-b border-call-panel-muted/25 bg-call-panel">
        <div className="mx-auto flex max-w-[1800px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-7 lg:px-10">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="rounded-xl bg-card p-1.5"><img src="/ete-logo.svg" alt="ETE Maria José Vasconcelos" className="h-11 w-11 object-contain sm:h-14 sm:w-14" /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-call-panel-muted sm:text-sm">ETE Maria José Vasconcelos</p>
              <h1 className="mt-1 text-lg font-black tracking-tight sm:text-2xl">Chamada de Matrículas</h1>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 inline-flex items-center gap-2 text-xs font-semibold text-call-panel-muted" title="Consulta de segurança a cada 15 segundos">
              {connection === "realtime" ? <Wifi size={16} /> : <WifiOff size={16} />}
              {connection === "realtime" ? "Tempo real" : connection === "polling" ? "Sincronização periódica" : "Conectando"}
            </span>
            {!soundReady && speechSupported && (
              <button type="button" onClick={activateSound} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-call-green px-4 py-2.5 text-sm font-black text-call-green-foreground hover:opacity-90">
                <Volume2 size={19} /> Ativar som
              </button>
            )}
            {soundReady && (
              <>
                <button type="button" onClick={() => current && announce(current)} disabled={!current || muted} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-call-panel-muted/40 px-3 py-2.5 text-xs font-bold text-call-panel-foreground hover:bg-call-panel-muted/10 disabled:opacity-50 sm:text-sm">
                  <RefreshCw size={17} /> Repetir anúncio
                </button>
                <button type="button" onClick={toggleMute} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-call-panel-muted/40 px-3 py-2.5 text-xs font-bold text-call-panel-foreground hover:bg-call-panel-muted/10 sm:text-sm">
                  {muted ? <Volume2 size={17} /> : <VolumeX size={17} />} {muted ? "Reativar voz" : "Silenciar"}
                </button>
              </>
            )}
            <button type="button" onClick={() => void openFullscreen()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-call-panel-muted/40 px-3 py-2.5 text-sm font-bold text-call-panel-foreground hover:bg-call-panel-muted/10" aria-label="Alternar tela cheia">
              <Maximize2 size={18} /><span className="hidden sm:inline">Tela cheia</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1800px] gap-5 p-4 sm:p-7 lg:p-10 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-live="polite" aria-atomic="true" className={`flex min-h-[58vh] flex-col items-center justify-center rounded-3xl border-2 px-4 py-10 text-center shadow-2xl sm:px-8 ${green ? "border-call-green bg-call-green text-call-green-foreground" : blue ? "border-slate-300 bg-white text-slate-900" : "border-call-panel-muted/50 bg-card text-card-foreground"}`}>
          {current ? (
            <>
              <p className="text-2xl font-black tracking-[0.08em] sm:text-4xl lg:text-5xl">{callColorLabel(current.color)}</p>
              <p data-testid="panel-call-number" className="my-3 font-mono text-[clamp(7rem,22vw,19rem)] font-black leading-none tracking-[-0.08em]">{formatCallNumber(current.number)}</p>
              <p className="text-base font-semibold opacity-75 sm:text-xl">Compareça ao atendimento de matrículas</p>
              <p className="mt-5 text-xs opacity-65 sm:text-sm">Chamada registrada em {new Date(current.called_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</p>
            </>
          ) : (
            <div className="py-16">
              <p className="text-3xl font-black sm:text-5xl">AGUARDANDO CHAMADA</p>
              <p className="mt-5 text-sm opacity-70 sm:text-base">{loading ? "Consultando o histórico…" : "A próxima senha aparecerá aqui automaticamente."}</p>
            </div>
          )}
        </section>

        <aside className="rounded-3xl border border-call-panel-muted/25 bg-call-panel-muted/5 p-5 xl:min-h-[58vh]">
          <h2 className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-call-panel-muted"><History size={17} /> Chamadas anteriores</h2>
          {previous.length ? (
            <ol className="mt-5 space-y-3">
              {previous.map((ticket) => (
                <li key={ticket.id} className="flex items-center justify-between rounded-2xl border border-call-panel-muted/20 px-4 py-4">
                  <div><p className="text-xs font-bold text-call-panel-muted">{callColorLabel(ticket.color)}</p><p className="mt-1 text-[11px] text-call-panel-muted">{new Date(ticket.called_at).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</p></div>
                  <span className="font-mono text-3xl font-black">{formatCallNumber(ticket.number)}</span>
                </li>
              ))}
            </ol>
          ) : <p className="mt-5 text-sm leading-6 text-call-panel-muted">As chamadas anteriores aparecerão aqui.</p>}
          <p className="mt-6 border-t border-call-panel-muted/20 pt-5 text-xs leading-5 text-call-panel-muted">Painel público: nenhum nome, CPF ou dado pessoal de estudante é consultado ou exibido.</p>
        </aside>
      </div>

      {!speechSupported && <p role="status" className="mx-4 mb-4 text-center text-sm text-call-panel-muted sm:mx-7">A voz não está disponível neste navegador; o painel visual continua funcionando.</p>}
      {speechSupported && soundReady && !speechError && <p role="status" className="mx-4 mb-4 text-center text-sm text-call-panel-muted sm:mx-7">Som ativado. As próximas senhas serão anunciadas automaticamente.</p>}
      {speechError && <p role="alert" className="mx-4 mb-4 text-center text-sm font-semibold text-destructive sm:mx-7">{speechError}</p>}
      {error && <div role="alert" className="mx-4 mb-5 flex items-center justify-center gap-2 rounded-xl border border-destructive bg-destructive/15 p-3 text-sm text-call-panel-foreground sm:mx-7"><AlertCircle size={18} /> {error} <button type="button" className="font-bold underline" onClick={() => void load()}>Tentar novamente</button></div>}
    </main>
  );
}
