"use client";

import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";

export default function ModeloPage() {
  const [m, setM] = useState<any | null>(null);
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8765"}/api/modelo/metrics`)
      .then((r) => r.json())
      .then((data) => {
        setM(data);
        setCarregado(true);
      })
      .catch(() => setCarregado(true));
  }, []);

  return (
    <>
      <Topbar titulo="Modelo & métricas" />
      <div className="p-6 space-y-4">
        {!carregado && <div className="card text-slate-500">Carregando…</div>}
        {carregado && !m && (
          <div className="card text-slate-500">
            Modelo não carregado — execute <code className="bg-slate-100 px-1.5 rounded">python ml/train_model.py</code>.
          </div>
        )}
        {m && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Stat label="Acurácia" value={`${(m.accuracy * 100).toFixed(2)}%`} />
              <Stat label="ROC AUC" value={m.roc_auc.toFixed(3)} />
              <Stat label="Algoritmo" value="Random Forest" />
            </div>

            <div className="card">
              <h3 className="font-semibold text-slate-900 mb-3">Matriz de confusão</h3>
              <div className="grid grid-cols-3 gap-1 max-w-md">
                <div className="text-xs text-slate-500"></div>
                <div className="text-xs text-slate-500 text-center">previsto: sem pico</div>
                <div className="text-xs text-slate-500 text-center">previsto: pico</div>
                {["real: sem pico", "real: pico"].map((label, r) => (
                  <>
                    <div className="text-xs text-slate-500 self-center">{label}</div>
                    {[0, 1].map((c) => (
                      <div
                        key={c}
                        className={`p-4 rounded text-center font-semibold ${
                          r === c ? "bg-green-100 text-green-700" : "bg-red-50 text-red-700"
                        }`}
                      >
                        {m.confusion_matrix[r][c]}
                      </div>
                    ))}
                  </>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-slate-900 mb-3">Importância das features</h3>
              <div className="space-y-2">
                {Object.entries(m.feature_importance)
                  .sort((a: any, b: any) => b[1] - a[1])
                  .map(([k, v]: any) => (
                    <div key={k}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-700">{k}</span>
                        <span className="text-slate-500">{(v * 100).toFixed(1)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-brand-500"
                          style={{ width: `${v * 100}%` }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card">
      <div className="text-xs uppercase tracking-wider text-slate-500">{label}</div>
      <div className="text-2xl font-semibold text-slate-900 mt-1">{value}</div>
    </div>
  );
}
