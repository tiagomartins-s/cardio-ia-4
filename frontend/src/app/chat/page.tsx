"use client";

import { useEffect, useRef, useState } from "react";
import Topbar from "@/components/Topbar";
import RiskBadge from "@/components/RiskBadge";
import { api, ChatTurnoOut, Predicao } from "@/lib/api";

type Mensagem = { autor: "paciente" | "bot"; texto: string; ts: string; sugestoes?: string[]; triagem?: Predicao | null };

export default function ChatPage() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([
    {
      autor: "bot",
      texto:
        "Olá! Sou a assistente virtual da CardioIA. Posso te ajudar a avaliar sintomas, agendar uma consulta ou tirar dúvidas. Como posso te ajudar hoje?",
      ts: new Date().toISOString(),
      sugestoes: ["Estou com dor no peito", "Quero marcar uma consulta", "Tenho uma dúvida"],
    },
  ]);
  const [sessao, setSessao] = useState<string | null>(null);
  const [estado, setEstado] = useState<string>("saudacao");
  const [texto, setTexto] = useState("");
  const [busy, setBusy] = useState(false);
  const lista = useRef<HTMLDivElement>(null);

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: "smooth" });
  }, [mensagens]);

  async function enviar(msg?: string) {
    const conteudo = (msg ?? texto).trim();
    if (!conteudo) return;
    setMensagens((m) => [...m, { autor: "paciente", texto: conteudo, ts: new Date().toISOString() }]);
    setTexto("");
    setBusy(true);
    try {
      const r: ChatTurnoOut = await api.chat(conteudo, sessao || undefined);
      setSessao(r.sessao_id);
      setEstado(r.estado);
      setMensagens((m) => [
        ...m,
        {
          autor: "bot",
          texto: r.resposta,
          ts: new Date().toISOString(),
          sugestoes: r.sugestoes,
          triagem: r.triagem,
        },
      ]);
    } catch (e: any) {
      setMensagens((m) => [
        ...m,
        { autor: "bot", texto: "Tive um problema ao processar. Pode repetir?", ts: new Date().toISOString() },
      ]);
    } finally {
      setBusy(false);
    }
  }

  function reiniciar() {
    setMensagens([
      {
        autor: "bot",
        texto: "Conversa reiniciada. Como posso te ajudar?",
        ts: new Date().toISOString(),
        sugestoes: ["Estou com dor no peito", "Quero marcar uma consulta", "Tenho uma dúvida"],
      },
    ]);
    setSessao(null);
    setEstado("saudacao");
  }

  return (
    <>
      <Topbar titulo="Chatbot do paciente" />
      <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card lg:col-span-2 flex flex-col h-[78vh]">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-brand-600 text-white flex items-center justify-center font-semibold">CI</div>
              <div>
                <div className="font-semibold text-slate-900">Assistente CardioIA</div>
                <div className="text-xs text-slate-500">
                  Estado: <span className="font-medium">{estado}</span>
                  {sessao && <> · sessão {sessao}</>}
                </div>
              </div>
            </div>
            <button onClick={reiniciar} className="text-xs text-brand-700 hover:underline">
              reiniciar conversa
            </button>
          </div>

          <div ref={lista} className="flex-1 overflow-y-auto space-y-3 pr-1">
            {mensagens.map((m, i) => (
              <Bolha key={i} m={m} onSugestao={enviar} />
            ))}
            {busy && (
              <div className="text-xs text-slate-400 flex items-center gap-1">
                <span className="animate-pulse">●</span>
                <span className="animate-pulse delay-75">●</span>
                <span className="animate-pulse delay-150">●</span>
                <span className="ml-2">digitando…</span>
              </div>
            )}
          </div>

          <div className="mt-3 flex gap-2">
            <input
              className="input"
              placeholder="Escreva sua mensagem…"
              value={texto}
              disabled={busy}
              onChange={(e) => setTexto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  enviar();
                }
              }}
            />
            <button className="btn-primary" onClick={() => enviar()} disabled={busy || !texto.trim()}>
              Enviar
            </button>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card">
            <h3 className="font-semibold text-slate-900 mb-2">Como funciona</h3>
            <ol className="text-sm text-slate-600 space-y-2 list-decimal list-inside">
              <li>O bot conversa com o paciente em linguagem natural.</li>
              <li>Quando suspeita clínica é detectada, ele coleta sinais vitais auto-relatados.</li>
              <li>Os sinais são enviados ao pipeline multiagente (mesmo da página /predicao).</li>
              <li>O retorno orienta o paciente — incluindo encaminhamento de urgência quando necessário.</li>
            </ol>
          </div>
          <div className="card text-xs text-slate-500">
            <p>
              Em produção este chatbot estaria desacoplado do software de gestão. Aqui, ambos
              compartilham a stack apenas para fins de demonstração.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

function Bolha({ m, onSugestao }: { m: Mensagem; onSugestao: (s: string) => void }) {
  const isBot = m.autor === "bot";
  return (
    <div className={`flex ${isBot ? "justify-start" : "justify-end"}`}>
      <div className={`max-w-[78%] ${isBot ? "" : "text-right"}`}>
        <div
          className={`inline-block px-4 py-2.5 rounded-2xl text-sm whitespace-pre-wrap ${
            isBot
              ? "bg-slate-100 text-slate-800 rounded-bl-sm"
              : "bg-brand-600 text-white rounded-br-sm"
          }`}
        >
          {m.texto}
        </div>
        {m.triagem && (
          <div className="mt-2 inline-flex items-center gap-2 text-xs bg-white border border-slate-200 rounded-lg px-3 py-2">
            <span className="text-slate-500">Triagem:</span>
            <RiskBadge classe={m.triagem.classificacao} />
            <span className="text-slate-700 font-medium">
              {(m.triagem.probabilidade * 100).toFixed(0)}%
            </span>
            <span className="text-slate-500">· nível {m.triagem.nivel_atencao}</span>
          </div>
        )}
        {isBot && m.sugestoes && m.sugestoes.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {m.sugestoes.map((s, i) => (
              <button
                key={i}
                onClick={() => onSugestao(s)}
                className="text-xs px-3 py-1 rounded-full border border-slate-200 hover:bg-slate-50 bg-white"
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
