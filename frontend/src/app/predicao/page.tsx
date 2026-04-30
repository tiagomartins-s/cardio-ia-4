"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Topbar from "@/components/Topbar";
import RiskBadge from "@/components/RiskBadge";
import { api, Paciente, Predicao, SinaisVitais } from "@/lib/api";

const DEFAULT_SINAIS: SinaisVitais = {
  idade: 60,
  frequencia_cardiaca: 80,
  spo2: 96,
  pressao_sistolica: 130,
  pressao_diastolica: 85,
  glicemia: 110,
  dor_toracica: false,
  historico_arritmia: false,
  historico_infarto: false,
  tabagista: false,
  diabetico: false,
  carga_sistema: 0.5,
  recursos_disponiveis: 0.7,
};

const PRESETS: { nome: string; sinais: SinaisVitais }[] = [
  {
    nome: "Caso crítico — dor torácica + arritmia",
    sinais: {
      idade: 72, frequencia_cardiaca: 138, spo2: 89,
      pressao_sistolica: 175, pressao_diastolica: 105, glicemia: 230,
      dor_toracica: true, historico_arritmia: true, historico_infarto: true,
      tabagista: true, diabetico: true,
      carga_sistema: 0.8, recursos_disponiveis: 0.3,
    },
  },
  {
    nome: "Caso moderado — hipertensão controlada",
    sinais: {
      idade: 58, frequencia_cardiaca: 92, spo2: 96,
      pressao_sistolica: 152, pressao_diastolica: 95, glicemia: 145,
      dor_toracica: false, historico_arritmia: false, historico_infarto: false,
      tabagista: true, diabetico: true,
      carga_sistema: 0.4, recursos_disponiveis: 0.7,
    },
  },
  {
    nome: "Caso baixo — adulto saudável",
    sinais: {
      idade: 34, frequencia_cardiaca: 72, spo2: 98,
      pressao_sistolica: 118, pressao_diastolica: 76, glicemia: 95,
      dor_toracica: false, historico_arritmia: false, historico_infarto: false,
      tabagista: false, diabetico: false,
      carga_sistema: 0.3, recursos_disponiveis: 0.8,
    },
  },
];

export default function Page() {
  return (
    <Suspense fallback={null}>
      <PredicaoPage />
    </Suspense>
  );
}

function PredicaoPage() {
  const sp = useSearchParams();
  const pacienteParam = sp.get("paciente");

  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [pacienteId, setPacienteId] = useState<number | "">("");
  const [sinais, setSinais] = useState<SinaisVitais>(DEFAULT_SINAIS);
  const [resultado, setResultado] = useState<Predicao | null>(null);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    api.pacientes().then(setPacientes).catch(() => {});
  }, []);

  useEffect(() => {
    if (pacienteParam) {
      setPacienteId(Number(pacienteParam));
    }
  }, [pacienteParam]);

  useEffect(() => {
    if (typeof pacienteId === "number") {
      const p = pacientes.find((x) => x.id === pacienteId);
      if (p) setSinais((s) => ({ ...s, idade: p.idade }));
    }
  }, [pacienteId, pacientes]);

  async function rodar() {
    setBusy(true);
    setErro(null);
    setResultado(null);
    try {
      const out = await api.predizer({
        paciente_id: typeof pacienteId === "number" ? pacienteId : undefined,
        sinais,
      });
      setResultado(out);
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Topbar titulo="Predição multiagente" />
      <div className="p-6 grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-slate-900">Sinais clínicos & operacionais</h2>
              <p className="text-sm text-slate-500">
                Os dados são enviados ao Orquestrador, que aciona o Analista de Risco
                e o Especialista em Protocolos.
              </p>
            </div>
            <select
              className="input w-44"
              value={pacienteId}
              onChange={(e) => setPacienteId(e.target.value === "" ? "" : Number(e.target.value))}
            >
              <option value="">Sem paciente</option>
              {pacientes.map((p) => (
                <option key={p.id} value={p.id}>{p.nome}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {PRESETS.map((p) => (
              <button
                key={p.nome}
                onClick={() => setSinais(p.sinais)}
                className="text-xs px-3 py-1.5 rounded-full border border-slate-200 hover:bg-slate-50"
              >
                {p.nome}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <NumInput label="Idade"   v={sinais.idade}                onChange={(v) => setSinais({ ...sinais, idade: v })} />
            <NumInput label="FC (bpm)" v={sinais.frequencia_cardiaca} onChange={(v) => setSinais({ ...sinais, frequencia_cardiaca: v })} />
            <NumInput label="SpO2 (%)" v={sinais.spo2}                onChange={(v) => setSinais({ ...sinais, spo2: v })} step={0.1} />
            <NumInput label="PA sistólica"  v={sinais.pressao_sistolica}  onChange={(v) => setSinais({ ...sinais, pressao_sistolica: v })} />
            <NumInput label="PA diastólica" v={sinais.pressao_diastolica} onChange={(v) => setSinais({ ...sinais, pressao_diastolica: v })} />
            <NumInput label="Glicemia"      v={sinais.glicemia}           onChange={(v) => setSinais({ ...sinais, glicemia: v })} />

            <Toggle label="Dor torácica"      v={sinais.dor_toracica}       onChange={(v) => setSinais({ ...sinais, dor_toracica: v })} />
            <Toggle label="Hist. arritmia"    v={sinais.historico_arritmia} onChange={(v) => setSinais({ ...sinais, historico_arritmia: v })} />
            <Toggle label="Hist. infarto"     v={sinais.historico_infarto}  onChange={(v) => setSinais({ ...sinais, historico_infarto: v })} />
            <Toggle label="Tabagista"         v={sinais.tabagista}          onChange={(v) => setSinais({ ...sinais, tabagista: v })} />
            <Toggle label="Diabético"         v={sinais.diabetico}          onChange={(v) => setSinais({ ...sinais, diabetico: v })} />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4">
            <SliderInput label="Carga do sistema" v={sinais.carga_sistema}      onChange={(v) => setSinais({ ...sinais, carga_sistema: v })} />
            <SliderInput label="Recursos disponíveis" v={sinais.recursos_disponiveis} onChange={(v) => setSinais({ ...sinais, recursos_disponiveis: v })} />
          </div>

          <div className="mt-5 flex items-center justify-between">
            {erro && <div className="text-sm text-red-600">{erro}</div>}
            <button className="btn-primary ml-auto" onClick={rodar} disabled={busy}>
              {busy ? "Executando agentes…" : "Executar pipeline"}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {resultado ? <Resultado p={resultado} /> : <Placeholder />}
        </div>
      </div>
    </>
  );
}

function NumInput({ label, v, onChange, step = 1 }: { label: string; v: number; onChange: (v: number) => void; step?: number }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input
        type="number"
        step={step}
        className="input"
        value={v}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

function Toggle({ label, v, onChange }: { label: string; v: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
      <input type="checkbox" checked={v} onChange={(e) => onChange(e.target.checked)} className="accent-brand-600" />
      <span className="text-sm text-slate-700">{label}</span>
    </label>
  );
}

function SliderInput({ label, v, onChange }: { label: string; v: number; onChange: (v: number) => void }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="label">{label}</label>
        <span className="text-xs text-slate-500">{(v * 100).toFixed(0)}%</span>
      </div>
      <input
        type="range" min={0} max={1} step={0.01} value={v}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-brand-600"
      />
    </div>
  );
}

function Placeholder() {
  return (
    <div className="card border-dashed bg-slate-50/50">
      <div className="text-center text-slate-500 py-12">
        <div className="text-4xl mb-3">🧠</div>
        <div className="font-medium text-slate-700">Preencha os sinais e execute o pipeline</div>
        <div className="text-sm mt-1">
          O resultado mostra probabilidade, classificação, protocolos e o trace dos agentes.
        </div>
      </div>
    </div>
  );
}

function Resultado({ p }: { p: Predicao }) {
  const cores = {
    rotina: "bg-green-100 text-green-700",
    monitorar: "bg-yellow-100 text-yellow-700",
    urgente: "bg-orange-100 text-orange-700",
    emergencia: "bg-red-100 text-red-700",
  };
  return (
    <>
      <div className="card">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-500">Saída do Orquestrador</div>
            <div className="text-3xl font-semibold text-slate-900 mt-1">
              {(p.probabilidade * 100).toFixed(1)}%
              <span className="ml-2 text-sm text-slate-500">probabilidade</span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <RiskBadge classe={p.classificacao} />
              <span className={`badge ${cores[p.nivel_atencao]}`}>{p.nivel_atencao}</span>
            </div>
          </div>
        </div>
        <div className="mt-4 text-sm text-slate-700 leading-relaxed">{p.recomendacao_final}</div>
      </div>

      <div className="card">
        <h3 className="font-semibold text-slate-900 mb-3">Fatores relevantes</h3>
        {p.fatores_relevantes.length === 0 ? (
          <div className="text-sm text-slate-500">Sem fatores destacáveis.</div>
        ) : (
          <ul className="space-y-1.5">
            {p.fatores_relevantes.map((f, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-brand-500 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card">
        <h3 className="font-semibold text-slate-900 mb-3">Protocolos aplicáveis</h3>
        {p.protocolos.length === 0 ? (
          <div className="text-sm text-slate-500">Nenhum protocolo agudo. Manter rotina.</div>
        ) : (
          <div className="space-y-3">
            {p.protocolos.map((pr) => (
              <div key={pr.codigo} className="border border-slate-200 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <div className="font-medium text-slate-900">{pr.codigo} — {pr.titulo}</div>
                  <RiskBadge classe={pr.severidade} />
                </div>
                <p className="text-sm text-slate-600 mt-1">{pr.descricao}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <details className="card open:shadow-lg">
        <summary className="cursor-pointer font-semibold text-slate-900">
          Trace dos agentes ({p.trace.length} mensagens)
        </summary>
        <div className="mt-3 space-y-2 max-h-96 overflow-auto pr-1">
          {p.trace.map((t, i) => (
            <div key={i} className="border-l-2 border-slate-200 pl-3 py-1">
              <div className="text-xs text-slate-500">
                <strong className="text-slate-700">{t.agente}</strong> · {t.papel} ·{" "}
                {new Date(t.timestamp).toLocaleTimeString("pt-BR")}
              </div>
              <div className="text-sm text-slate-800 whitespace-pre-wrap">{t.conteudo}</div>
            </div>
          ))}
        </div>
      </details>
    </>
  );
}
