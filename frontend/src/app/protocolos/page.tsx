"use client";

import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import RiskBadge from "@/components/RiskBadge";
import { api, Protocolo } from "@/lib/api";

const OPS_LBL: Record<string, string> = {
  "==": "=",
  "!=": "≠",
  ">": ">",
  ">=": "≥",
  "<": "<",
  "<=": "≤",
};

export default function ProtocolosPage() {
  const [protocolos, setProtocolos] = useState<Protocolo[]>([]);

  useEffect(() => {
    api.protocolos().then(setProtocolos).catch(() => {});
  }, []);

  return (
    <>
      <Topbar titulo="Protocolos clínicos" />
      <div className="p-6 space-y-4">
        <div className="card">
          <h2 className="font-semibold text-slate-900">Base consultada pelo Especialista em Protocolos</h2>
          <p className="text-sm text-slate-500">
            Cada protocolo possui gatilhos numéricos/booleanos. O agente avalia os sinais
            recebidos contra esses gatilhos e devolve a lista priorizada por severidade.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {protocolos.map((p) => (
            <div key={p.codigo} className="card">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-slate-500">{p.codigo}</div>
                  <div className="font-semibold text-slate-900">{p.titulo}</div>
                </div>
                <RiskBadge classe={p.severidade} />
              </div>
              <p className="text-sm text-slate-700 mt-3 leading-relaxed">{p.descricao}</p>
              <div className="mt-3">
                <div className="text-xs uppercase tracking-wider text-slate-500 mb-1.5">
                  Gatilhos
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {p.gatilhos.map((g, i) => (
                    <span
                      key={i}
                      className="text-xs bg-slate-100 text-slate-700 rounded-md px-2 py-1 font-mono"
                    >
                      {g.campo} {OPS_LBL[g.op] ?? g.op} {String(g.valor)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
