"use client";

import { useEffect, useState } from "react";
import Topbar from "@/components/Topbar";
import { api, Paciente } from "@/lib/api";
import Link from "next/link";

export default function PacientesPage() {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    nome: "",
    idade: 50,
    sexo: "F" as "F" | "M" | "O",
    documento: "",
    telefone: "",
    observacoes: "",
  });
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function recarregar() {
    setPacientes(await api.pacientes());
  }

  useEffect(() => {
    recarregar().catch(() => {});
  }, []);

  async function salvar() {
    setBusy(true);
    setErro(null);
    try {
      await api.criarPaciente(form);
      setOpen(false);
      setForm({ nome: "", idade: 50, sexo: "F", documento: "", telefone: "", observacoes: "" });
      await recarregar();
    } catch (e: any) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function remover(id: number) {
    if (!confirm("Remover paciente?")) return;
    await api.removerPaciente(id);
    recarregar();
  }

  return (
    <>
      <Topbar titulo="Pacientes" />
      <div className="p-6 space-y-4">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold text-slate-900">Cadastro</h2>
              <p className="text-sm text-slate-500">Pacientes acompanhados pela clínica.</p>
            </div>
            <button onClick={() => setOpen(true)} className="btn-primary">+ Novo paciente</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 text-xs uppercase border-b border-slate-200">
                  <th className="py-2 font-medium">#</th>
                  <th className="py-2 font-medium">Nome</th>
                  <th className="py-2 font-medium">Idade</th>
                  <th className="py-2 font-medium">Sexo</th>
                  <th className="py-2 font-medium">Documento</th>
                  <th className="py-2 font-medium">Telefone</th>
                  <th className="py-2 font-medium">Cadastro</th>
                  <th className="py-2 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {pacientes.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100">
                    <td className="py-2 text-slate-500">#{p.id}</td>
                    <td className="py-2 font-medium text-slate-900">{p.nome}</td>
                    <td className="py-2">{p.idade}</td>
                    <td className="py-2">{p.sexo}</td>
                    <td className="py-2 text-slate-600">{p.documento ?? "—"}</td>
                    <td className="py-2 text-slate-600">{p.telefone ?? "—"}</td>
                    <td className="py-2 text-slate-500">
                      {new Date(p.criado_em).toLocaleDateString("pt-BR")}
                    </td>
                    <td className="py-2 text-right space-x-2">
                      <Link href={`/predicao?paciente=${p.id}`} className="text-brand-700 hover:underline text-xs">
                        avaliar
                      </Link>
                      <button
                        onClick={() => remover(p.id)}
                        className="text-red-600 hover:underline text-xs"
                      >
                        remover
                      </button>
                    </td>
                  </tr>
                ))}
                {pacientes.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500">
                      Nenhum paciente — clique em "+ Novo paciente".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 bg-slate-900/30 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-lg p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Novo paciente</h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="label">Nome completo</label>
                <input
                  className="input"
                  value={form.nome}
                  onChange={(e) => setForm({ ...form, nome: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Idade</label>
                <input
                  type="number"
                  className="input"
                  value={form.idade}
                  onChange={(e) => setForm({ ...form, idade: Number(e.target.value) })}
                />
              </div>
              <div>
                <label className="label">Sexo</label>
                <select
                  className="input"
                  value={form.sexo}
                  onChange={(e) => setForm({ ...form, sexo: e.target.value as any })}
                >
                  <option value="F">Feminino</option>
                  <option value="M">Masculino</option>
                  <option value="O">Outro</option>
                </select>
              </div>
              <div>
                <label className="label">Documento</label>
                <input
                  className="input"
                  value={form.documento}
                  onChange={(e) => setForm({ ...form, documento: e.target.value })}
                />
              </div>
              <div>
                <label className="label">Telefone</label>
                <input
                  className="input"
                  value={form.telefone}
                  onChange={(e) => setForm({ ...form, telefone: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <label className="label">Observações</label>
                <textarea
                  className="input"
                  rows={3}
                  value={form.observacoes}
                  onChange={(e) => setForm({ ...form, observacoes: e.target.value })}
                />
              </div>
            </div>
            {erro && <div className="mt-3 text-sm text-red-600">{erro}</div>}
            <div className="flex justify-end gap-2 mt-5">
              <button className="btn-secondary" onClick={() => setOpen(false)}>Cancelar</button>
              <button className="btn-primary" disabled={busy || !form.nome} onClick={salvar}>
                {busy ? "Salvando…" : "Salvar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
