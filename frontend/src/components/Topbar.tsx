"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";

export default function Topbar({ titulo }: { titulo: string }) {
  const [ok, setOk] = useState<boolean | null>(null);
  const [modelo, setModelo] = useState<any>(null);
  useEffect(() => {
    api.health()
      .then((h) => {
        setOk(true);
        setModelo(h.modelo);
      })
      .catch(() => setOk(false));
  }, []);

  return (
    <header className="h-14 border-b border-slate-200 bg-white flex items-center justify-between px-6">
      <h1 className="font-semibold text-slate-900 text-lg">{titulo}</h1>
      <div className="flex items-center gap-3 text-xs">
        <div className="flex items-center gap-1.5">
          <span
            className={`w-2 h-2 rounded-full ${
              ok === null ? "bg-slate-300" : ok ? "bg-green-500" : "bg-red-500"
            }`}
          />
          <span className="text-slate-600">
            API {ok === null ? "…" : ok ? "online" : "offline"}
          </span>
        </div>
        {modelo && (
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                modelo.fallback ? "bg-yellow-400" : "bg-blue-500"
              }`}
            />
            <span className="text-slate-600">
              modelo {modelo.fallback ? "fallback" : "carregado"}
            </span>
          </div>
        )}
        <div className="text-slate-500 hidden md:block">
          {new Date().toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "2-digit",
            month: "long",
          })}
        </div>
      </div>
    </header>
  );
}
