# CardioIA — Fase 6

> Sistema preditivo multiagente para eventos cardíacos, com plataforma de gestão clínica em **Next.js**, backend **FastAPI** sobre **SQLite** e modelo de Machine Learning treinado em base sintética.

A entrega cobre por completo as duas partes da Fase 6:

- **PARTE 1** — Modelo preditivo de pico de risco (Random Forest treinado sobre base sintética balanceada, salvo em `ml/model.joblib`).
- **PARTE 2** — Sistema multiagente com Orquestrador, Analista de Risco e Especialista em Protocolos, integrando o modelo via tools, com handoffs, histórico de mensagens e validação de saída via Pydantic.

Adicionalmente, o sistema oferece um **chatbot do paciente** integrado ao mesmo frontend (em produção ele ficaria desacoplado da plataforma de gestão; aqui ambos compartilham a stack apenas para fins de demonstração).

---

## 📁 Estrutura do projeto

```
cardio-ia-4/
├── ml/                              ← PARTE 1
│   ├── notebook_cardio_ia.ipynb     ← notebook estilo Colab
│   ├── generate_data.py             ← geração da base sintética
│   ├── train_model.py               ← treinamento + métricas + joblib
│   ├── data/pacientes.csv           ← dataset gerado (4000 amostras)
│   ├── model.joblib                 ← modelo serializado
│   └── metrics.json                 ← métricas exportadas
│
├── backend/                         ← FastAPI + SQLite + agentes
│   ├── app/
│   │   ├── main.py                  ← endpoints REST
│   │   ├── db.py                    ← SQLite (schema + connection pool)
│   │   ├── repository.py            ← acesso a dados
│   │   ├── schemas.py               ← validação Pydantic in/out
│   │   ├── ml_service.py            ← carga do joblib + fallback heurístico
│   │   ├── protocols_seed.py        ← base de protocolos clínicos
│   │   └── agents/
│   │       ├── framework.py         ← Tool / Agent / Context / Runner
│   │       ├── orchestrator.py      ← Agente Orquestrador
│   │       ├── risk_analyst.py      ← Agente Analista de Risco
│   │       ├── protocol_specialist.py ← Agente Especialista em Protocolos
│   │       └── chat_agent.py        ← Chatbot do paciente
│   ├── seeds/seed_pacientes.py      ← seed idempotente
│   └── requirements.txt
│
├── frontend/                        ← Next.js 14 (App Router) + Tailwind
│   └── src/
│       ├── app/
│       │   ├── page.tsx             ← Dashboard
│       │   ├── pacientes/page.tsx   ← Cadastro / lista
│       │   ├── predicao/page.tsx    ← Pipeline multiagente (com trace)
│       │   ├── protocolos/page.tsx  ← Base de protocolos
│       │   ├── modelo/page.tsx      ← Métricas do modelo
│       │   └── chat/page.tsx        ← Chatbot do paciente
│       ├── components/
│       └── lib/api.ts
│
└── docs/
    ├── arquitetura.md               ← documento PDF de arquitetura
    ├── relatorio_tecnico.md         ← relatório técnico (PARTE 1)
    └── script_video.md              ← script de vídeo (≤ 3 min)
```

---

## 🚀 Como executar

### 0. Pré-requisitos

- **Python 3.11+** (testado em 3.14)
- **Node.js 20+** e **npm 10+**

### 1. Ambiente Python único (ML + Backend)

Há um único `requirements.txt` na raiz que cobre treino do modelo e API FastAPI.
O `backend/requirements.txt` apenas referencia o arquivo raiz com `-r ../requirements.txt`.

```bash
python -m venv .venv
# Windows
.venv\Scripts\activate
# Linux/macOS
source .venv/bin/activate

pip install -r requirements.txt
```

### 2. Treinar o modelo (PARTE 1)

```bash
cd ml
python train_model.py
```

Isso gera `ml/data/pacientes.csv`, `ml/model.joblib` e `ml/metrics.json`.

> Alternativa: abrir `ml/notebook_cardio_ia.ipynb` no Google Colab/Jupyter e executar todas as células.

### 3. Subir o backend

```bash
cd backend
python seeds/seed_pacientes.py          # popula 6 pacientes-exemplo + 9 protocolos
python -m uvicorn app.main:app --port 8765
```

API publicada em `http://127.0.0.1:8765` (Swagger em `/docs`).

### 4. Subir o frontend

```bash
cd frontend
npm install
npm run dev
```

Aplicação em `http://localhost:3000`.

> Para apontar a um backend remoto, defina `NEXT_PUBLIC_API_URL` em `.env.local`.

---

## 🔌 Endpoints principais

| Método | Rota                          | Descrição                                                    |
|--------|-------------------------------|--------------------------------------------------------------|
| GET    | `/api/health`                 | status da API e do modelo                                    |
| GET    | `/api/modelo/metrics`         | métricas do classificador (acurácia, AUC, importâncias)      |
| GET/POST/DELETE | `/api/pacientes`     | CRUD de pacientes                                            |
| GET    | `/api/protocolos`             | base de protocolos clínicos                                  |
| **POST** | **`/api/predicoes`**        | **executa o pipeline multiagente** e devolve trace + saída validada |
| GET    | `/api/predicoes`              | histórico de predições                                       |
| POST   | `/api/chat`                   | turno do chatbot (state-machine + handoff ao pipeline)       |

### Exemplo de chamada — predição multiagente

```bash
curl -X POST http://127.0.0.1:8765/api/predicoes \
  -H "Content-Type: application/json" \
  -d '{
    "paciente_id": 1,
    "sinais": {
      "idade": 68, "frequencia_cardiaca": 122, "spo2": 91.5,
      "pressao_sistolica": 168, "pressao_diastolica": 102, "glicemia": 215,
      "dor_toracica": true, "historico_arritmia": true, "historico_infarto": false,
      "tabagista": true, "diabetico": true,
      "carga_sistema": 0.72, "recursos_disponiveis": 0.35
    }
  }'
```

Resposta (resumida):

```json
{
  "probabilidade": 0.618,
  "classificacao": "ALTO",
  "nivel_atencao": "urgente",
  "fatores_relevantes": ["taquicardia (FC=122 bpm)", "hipoxemia (SpO2=91.5%)", "..."],
  "protocolos": [
    {"codigo": "ARR-003", "severidade": "ALTO", "...": "..."},
    {"codigo": "OPS-009", "severidade": "ALTO", "...": "..."}
  ],
  "recomendacao_final": "Risco ALTO (probabilidade 62%). Encaminhamento sugerido: atendimento URGENTE. ...",
  "trace": [{"agente": "Orquestrador", "papel": "thought", "...": "..."}, ... 21 itens ... ]
}
```

---

## 🤖 Sistema multiagente — visão rápida

```
                ┌──────────────────────┐
   Sinais ─►    │     Orquestrador     │ ──► saída validada (Pydantic)
                └──────────┬───────────┘
                  handoff  │   ▲ handoff
                           ▼   │
                ┌──────────────────────┐
                │  Analista de Risco   │  tools: prever_pico_risco,
                │  (modelo ML)         │         extrair_fatores_clinicos
                └──────────┬───────────┘
                           │ handoff
                           ▼
                ┌──────────────────────┐
                │ Especialista em      │  tools: buscar_protocolos,
                │ Protocolos (SQLite)  │         casar_protocolos,
                └──────────────────────┘         definir_nivel_atencao
```

- **Handoffs** — implementados como retorno do nome do próximo agente em `Agent.run()`. O `Runner` percorre o grafo até `None`.
- **Tools** — funções decoradas com `@tool(name, description)`; cada agente declara as suas em `tools = [...]`.
- **Histórico de mensagens** — `Context.historico` registra `thought`/`tool_call`/`tool_result`/`handoff`/`final` com timestamp; é devolvido ao cliente em `predicao.trace`.
- **Validação de saída** — `validar_saida(PredicaoOut, dict)` aplica `model_validate` e devolve a resposta tipada.

Documento completo em [`docs/arquitetura.md`](docs/arquitetura.md).

---

## 💬 Chatbot do paciente

Localizado em `/chat`. Em uma implantação real ele estaria em uma app pública separada
do software de gestão; aqui compartilham a stack apenas para demonstração.

Fluxo:

1. Saudação e roteamento por intenção (sintomas, agendamento, dúvida)
2. Coleta guiada de sinais auto-relatados (idade, FC, SpO2, PA, dor torácica, histórico)
3. Disparo do pipeline multiagente (mesmo da `/predicao`)
4. Encaminhamento clínico — **emergencia / urgente / monitorar / rotina**

---

## 🧪 Reproduzibilidade

- A função `gerar_dataset(seed=42)` produz a base de forma determinística.
- O modelo (`RandomForestClassifier`, `random_state=42`) e o `train_test_split(stratify, random_state=42)` garantem métricas estáveis (≈ acurácia 0.756, AUC 0.815).
- O backend cai num **fallback heurístico calibrado** se `model.joblib` não existir — assim o sistema continua operacional para demonstrações.

---

## 📦 Dependências chave

- **Backend**: FastAPI · Pydantic 2 · scikit-learn · joblib · SQLite (stdlib)
- **Frontend**: Next.js 14 · React 18 · TypeScript · Tailwind CSS

---

## 📄 Documentos da entrega

- [`docs/relatorio_tecnico.md`](docs/relatorio_tecnico.md) — relatório da PARTE 1 (≤ 2 páginas)
- [`docs/arquitetura.md`](docs/arquitetura.md) — diagrama + papéis dos agentes + exemplo I/O (≤ 3 páginas)
- [`docs/script_video.md`](docs/script_video.md) — script de vídeo (≤ 3 min)
