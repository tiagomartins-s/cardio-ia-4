// Client-side API helper. Uses NEXT_PUBLIC_API_URL.

export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8765";

export type Paciente = {
  id: number;
  nome: string;
  idade: number;
  sexo: "F" | "M" | "O";
  documento?: string | null;
  telefone?: string | null;
  observacoes?: string | null;
  criado_em: string;
};

export type Protocolo = {
  id: number;
  codigo: string;
  titulo: string;
  descricao: string;
  severidade: "BAIXO" | "MODERADO" | "ALTO" | "CRITICO";
  gatilhos: { campo: string; op: string; valor: number | boolean }[];
};

export type SinaisVitais = {
  idade: number;
  frequencia_cardiaca: number;
  spo2: number;
  pressao_sistolica: number;
  pressao_diastolica: number;
  glicemia: number;
  dor_toracica: boolean;
  historico_arritmia: boolean;
  historico_infarto: boolean;
  tabagista: boolean;
  diabetico: boolean;
  carga_sistema: number;
  recursos_disponiveis: number;
};

export type TraceMensagem = {
  agente: string;
  papel: "thought" | "tool_call" | "tool_result" | "handoff" | "final";
  conteudo: string;
  metadados: Record<string, unknown>;
  timestamp: string;
};

export type Predicao = {
  paciente_id: number | null;
  nome: string | null;
  probabilidade: number;
  classificacao: "BAIXO" | "MODERADO" | "ALTO" | "CRITICO";
  nivel_atencao: "rotina" | "monitorar" | "urgente" | "emergencia";
  fatores_relevantes: string[];
  protocolos: {
    codigo: string;
    titulo: string;
    descricao: string;
    severidade: "BAIXO" | "MODERADO" | "ALTO" | "CRITICO";
  }[];
  recomendacao_final: string;
  trace: TraceMensagem[];
  gerado_em: string;
};

export type ChatTurnoOut = {
  sessao_id: string;
  resposta: string;
  estado:
    | "saudacao"
    | "coletando_sintomas"
    | "triando"
    | "encaminhado"
    | "agendamento"
    | "encerrado";
  sugestoes: string[];
  triagem: Predicao | null;
};

async function req<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const r = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
    cache: "no-store",
  });
  if (!r.ok) {
    const msg = await r.text();
    throw new Error(`API ${r.status}: ${msg}`);
  }
  if (r.status === 204) return undefined as T;
  return (await r.json()) as T;
}

export const api = {
  health: () => req<{ status: string; modelo: any }>("/api/health"),
  modeloMetrics: () =>
    req<{
      accuracy: number;
      roc_auc: number;
      confusion_matrix: number[][];
      feature_importance: Record<string, number>;
    } | null>("/api/modelo/metrics"),
  pacientes: () => req<Paciente[]>("/api/pacientes"),
  criarPaciente: (p: Omit<Paciente, "id" | "criado_em">) =>
    req<Paciente>("/api/pacientes", {
      method: "POST",
      body: JSON.stringify(p),
    }),
  removerPaciente: (id: number) =>
    req<void>(`/api/pacientes/${id}`, { method: "DELETE" }),
  protocolos: () => req<Protocolo[]>("/api/protocolos"),
  predizer: (input: { paciente_id?: number; nome?: string; sinais: SinaisVitais }) =>
    req<Predicao>("/api/predicoes", {
      method: "POST",
      body: JSON.stringify(input),
    }),
  predicoes: (paciente_id?: number) =>
    req<{ id: number; payload: Predicao; criado_em: string }[]>(
      `/api/predicoes${paciente_id ? `?paciente_id=${paciente_id}` : ""}`,
    ),
  chat: (mensagem: string, sessao_id?: string, paciente_id?: number) =>
    req<ChatTurnoOut>("/api/chat", {
      method: "POST",
      body: JSON.stringify({ mensagem, sessao_id, paciente_id }),
    }),
};

export function classToTag(c: Predicao["classificacao"]) {
  return {
    BAIXO: "tag-baixo",
    MODERADO: "tag-moderado",
    ALTO: "tag-alto",
    CRITICO: "tag-critico",
  }[c];
}
