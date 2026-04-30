"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Dashboard", icon: "▣" },
  { href: "/pacientes", label: "Pacientes", icon: "👤" },
  { href: "/predicao", label: "Predição multiagente", icon: "🧠" },
  { href: "/protocolos", label: "Protocolos", icon: "📋" },
  { href: "/modelo", label: "Modelo & métricas", icon: "📈" },
  { href: "/chat", label: "Chatbot do paciente", icon: "💬" },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-64 shrink-0 bg-white border-r border-slate-200 min-h-screen flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white font-bold">
            ❤
          </div>
          <div>
            <div className="font-semibold text-slate-900">CardioIA</div>
            <div className="text-xs text-slate-500">Gestão clínica + IA</div>
          </div>
        </div>
      </div>
      <nav className="p-3 flex flex-col gap-1">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition ${
                active
                  ? "bg-brand-50 text-brand-700 font-medium"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span className="w-5 text-center">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto p-4 text-xs text-slate-500 border-t border-slate-200">
        <div className="font-medium text-slate-600">CardioIA · Fase 6</div>
        <div>v1.0 · {new Date().getFullYear()}</div>
      </div>
    </aside>
  );
}
