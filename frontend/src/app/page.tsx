"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Topbar from "@/components/Topbar";
import RiskBadge from "@/components/RiskBadge";
import { api, Paciente, Predicao } from "@/lib/api";

export default function Dashboard() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [predicoes, setPredicoes] = useState<{ id: number; payload: Predicao; criado_em: string }[]>([]);
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    api.pacientes().then(setPacientes).catch(() => {});
    api.predicoes().then(setPredicoes).catch(() => {});
    api.modeloMetrics().then(setMetrics).catch(() => {});
  }, []);

  const dist: Record<string, number> = { BAIXO: 0, MODERADO: 0, ALTO: 0, CRITICO: 0 };
  predicoes.forEach((p) => (dist[p.payload.classificacao] += 1));
  const totalPred = predicoes.length || 1;

  return (
    <>
      <Topbar titulo="Dashboard" />
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card label="Pacientes ativos" value={pacientes.length} accent="brand" sub="cadastrados na clínica" />
          <Card label="Predições realizadas" value={predicoes.length} accent="indigo" sub="histórico do sistema" />
          <Card
            label="Acurácia do modelo"
            value={metrics ? `${(metrics.accuracy * 100).toFixed(1)}%` : "—"}
            accent="green"
            sub={metrics ? `AUC ${metrics.roc_auc.toFixed(2)}` : "modelo não carregado"}
          />
          <Card
            label="Casos críticos hoje"
            value={dist.CRITICO}
            accent="red"
            sub={`${dist.ALTO} de risco alto`}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="card lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900">Distribuição de risco</h2>
              <Link href="/predicao" className="text-xs text-brand-700 hover:underline">
                nova predição →
              </Link>
            </div>
            <div className="space-y-3">
              {(["CRITICO", "ALTO", "MODERADO", "BAIXO"] as const).map((c) => {
                const pct = (dist[c] / totalPred) * 100;
                return (
                  <div key={c}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <RiskBadge classe={c} />
                      <span className="text-slate-500">{dist[c]} casos</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full ${
                          c === "CRITICO" ? "bg-red-500" :
                          c === "ALTO"    ? "bg-orange-500" :
                          c === "MODERADO"? "bg-yellow-400" : "bg-green-500"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="card">
            <h2 className="font-semibold text-slate-900 mb-4">Acesso rápido</h2>
            <div className="grid grid-cols-2 gap-2">
              <QuickLink href="/predicao" title="Avaliar paciente" desc="Pipeline multiagente" />
              <QuickLink href="/pacientes" title="Cadastro" desc="Novo paciente" />
              <QuickLink href="/protocolos" title="Protocolos" desc="Base clínica" />
              <QuickLink href="/chat" title="Chatbot" desc="Atendimento" />
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Predições recentes</h2>
            <Link href="/predicao" className="text-xs text-brand-700 hover:underline">
              ver todas →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 text-xs uppercase border-b border-slate-200">
                  <th className="py-2 font-medium">Paciente</th>
                  <th className="py-2 font-medium">Classificação</th>
                  <th className="py-2 font-medium">Probabilidade</th>
                  <th className="py-2 font-medium">Nível</th>
                  <th className="py-2 font-medium">Quando</th>
                </tr>
              </thead>
              <tbody>
                {predicoes.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      Nenhuma predição registrada — abra "Predição multiagente".
                    </td>
                  </tr>
                )}
                {predicoes.slice(0, 8).map((p) => (
                  <tr key={p.id} className="border-b border-slate-100">
                    <td className="py-2">{p.payload.nome ?? `#${p.payload.paciente_id ?? "—"}`}</td>
                    <td className="py-2"><RiskBadge classe={p.payload.classificacao} /></td>
                    <td className="py-2">{(p.payload.probabilidade * 100).toFixed(1)}%</td>
                    <td className="py-2 text-slate-600">{p.payload.nivel_atencao}</td>
                    <td className="py-2 text-slate-500">{new Date(p.criado_em).toLocaleString("pt-BR")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}

function Card({
  label, value, sub, accent,
}: { label: string; value: string | number; sub?: string; accent: "brand" | "green" | "red" | "indigo" }) {
  const accents = {
    brand:  "from-brand-50 to-white border-brand-100 text-brand-700",
    green:  "from-green-50 to-white border-green-100 text-green-700",
    red:    "from-red-50 to-white border-red-100 text-red-700",
    indigo: "from-indigo-50 to-white border-indigo-100 text-indigo-700",
  } as const;
  return (
    <div className={`rounded-xl border bg-gradient-to-br ${accents[accent]} p-4 shadow-card`}>
      <div className="text-xs uppercase tracking-wider opacity-70">{label}</div>
      <div className="text-3xl font-semibold mt-1 text-slate-900">{value}</div>
      {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
    </div>
  );
}

function QuickLink({ href, title, desc }: { href: string; title: string; desc: string }) {
  return (
    <Link
      href={href}
      className="block p-3 rounded-lg border border-slate-200 hover:border-brand-300 hover:bg-brand-50/30 transition"
    >
      <div className="text-sm font-medium text-slate-900">{title}</div>
      <div className="text-xs text-slate-500 mt-0.5">{desc}</div>
    </Link>
  );
}
