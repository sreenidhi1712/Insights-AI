# Insights-AI Monorepo

> **Natural-language data insights for any business database — MVP stage.**  
> A full-stack Text-to-SQL agent that lets clinic/hospital staff (and any business with their own database) ask questions about their data in plain English and get answers back as text, tables, or charts.

---

## 📖 What this project is

Most businesses have their own database, but showing *specific, custom* information isn't always possible. A developer can build a few fixed reports and a few charts — but not every combination a user might want.

**Insights-AI** is a data-visualization project that changes that. Any business user (shop vendors, hospital management, clinics, etc.) can type a question like *"How many appointments did Cardiology have last month?"* and the agent:

1. Understands the question against the real database schema
2. Writes a safe, read-only SQL query
3. Executes it
4. Returns the answer as **plain text**, a **table**, or a **chart** (bar / line / pie)

It is intentionally scoped to **read-only insights** — no writes, no complex procedural SQL — so it is safe to point at a real database.

---

## 🚀 What it does right now (MVP)

This is a **Minimum Viable Product**. Today it:

- Exposes a chat UI where users ask questions in natural language
- Calls a backend agent API (`POST /api/query`)
- Validates the question is data-related and read-only
- Generates a single `SELECT` query (no `SELECT *`, no `;`, no comments)
- Verifies the query against guardrails before execution
- Executes it against a clinic/hospital example database (MySQL)
- Formats the result into the frontend's output schema
- Displays the answer as **text**, **table**, **bar chart**, **line chart**, or **pie chart**
- Shows the generated SQL for transparency
- Flags queries that need clarification or that errored

**Example questions:**
- *"How many patients do we have?"*
- *"List appointments by doctor in Cardiology"*
- *"Show me prescriptions as a bar chart"*

---

## 🛡️ Guardrails (MVP)

To keep the database safe, the agent enforces:

| Guardrail | What it does |
|---|---|
| **Read-only** | Only `SELECT` statements are allowed |
| **Single statement** | No `;`, no multiple statements, no comments (`--`, `/* */`) |
| **No write keywords** | `INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, `TRUNCATE`, `CREATE`, `REPLACE`, `GRANT`, `LOAD`, `INTO OUTFILE`, `SLEEP`, `BENCHMARK` are blocked |
| **Schema-bound** | Every table/column must exist in the schema; joins must match real foreign keys |
| **Complex SQL blocked** | CTEs, views, and other complex constructs are not allowed through the verifier |
| **Structured output** | The formatter returns JSON matching the frontend schema so the UI can render text/table/chart reliably |

The flow uses a **multi-step verifier**:

```
Question → Validator → SQL Generator → Verifier → Executor → Formatter → Frontend UI
```

If any step fails, the request is routed to the formatter with an error or clarification message instead of reaching the database unsafely.

---

## 🗺️ Future roadmap

This is an MVP and will be developed into a proper, production-grade full-stack project.

### Stage 2 — Interactive & capable
- **Human-in-the-loop (HITL):** let users confirm or refine queries before execution
- **More complex queries:** support sets, CTEs
- **Updated guardrails & output schema** for better output and UI
- **More interactive UI**
- **Agentic act/react features** — agents that can act on or react to results

### Stage 3 — Multi-user, scalable, extensible
- **Chat persistence & multi-user support:** connect a database to store users and conversations
- **RBAC:** role-based access control; higher roles can delete/update data
- **Conversation history UI:** fetch and display past conversations on frontend and backend
- **Context-window handling** for conversations
- **Multi-agent orchestration** for better results and new features
- **More scalable backend architecture**
- **PDF/Excel export** of generated reports

---

## 🏗️ Repository structure

```
Insights-AI-Monorepo/
├── README.md                 # This file — project overview, MVP status, roadmap
├── Frontend/                 # React + Vite chat UI (text / table / charts)
│   ├── README.md             # Frontend setup, components, flow
│   ├── src/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── index.css
│   │   ├── components/       # Chat, InputBox, Message, TableView, ChartView
│   │   ├── services/         # api.ts — backend API client
│   │   └── types/            # Shared TypeScript types
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── backend/                  # Node/Express Text-to-SQL agent (LangGraph + Prisma + MySQL)
│   ├── README.md             # Backend setup, agent graph, API, guardrails
│   ├── src/
│   │   ├── server.ts         # Express app, /health, POST /api/query
│   │   ├── routes/query.ts   # Request handler invoking the LangGraph agent
│   │   ├── graph/index.ts    # Agent state graph (validator → generator → verifier → executor → formatter)
│   │   ├── nodes/            # questionValidator, sqlGenerator, queryVerifier, queryExecutor, responseFormatter
│   │   ├── lib/db.ts         # Prisma client singleton
│   │   ├── model.ts          # ChatOpenAI LLM instance
│   │   ├── constants/        # System prompts + schema JSON
│   │   ├── helpers/          # JSON extraction/parsing helpers
│   │   ├── types/            # AgentState, output schema, NodeResult
│   │   └── schema.json       # Database schema supplied to the LLM
│   ├── prisma/
│   │   ├── schema.prisma     # Prisma data model (clinic/hospital example)
│   │   └── seed.sql          # Seed data
│   ├── .env.example          # Copy to .env and fill in values
│   ├── package.json
│   └── tsconfig.json
└── .gitignore
```

---

## 🛠️ Quick start

### Prerequisites
- Node.js 18+
- MySQL 8 (local or remote)
- An LLM provider compatible with the OpenAI chat-completions API (defaults to `http://127.0.0.1:8082/v1`)

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env: set DATABASE_URL, OPENAI_API_KEY, OPENAI_BASE_URL, MODEL_NAME

npm install
npx prisma generate
# Create the clinic_db database, then load seed data:
# mysql -u root -p clinic_db < prisma/seed.sql
npm run dev        # http://localhost:4000
```

See [backend/README.md](./backend/README.md) for full details.

### 2. Frontend

```bash
cd Frontend
npm install
npm run dev        # http://localhost:5173
```

The dev server proxies `/api` to `http://localhost:4000` automatically.

See [Frontend/README.md](./Frontend/README.md) for full details.

---

## 📸 Screenshots

MVP screenshots:

<img src="assets/Insights-AI-MVP1.jpeg" alt="Chat UI" width="600" />
<img src="assets/Insights-AI-MVP2.jpeg" alt="Table view" width="600" />
<img src="assets/Insights-AI-MVP4.jpeg" alt="Bar chart" width="600" />
<img src="assets/Insights-AI-MVP3.jpeg" alt="Pie chart" width="600" />

---


*Built with React, Vite, MUI, Recharts, Express, LangGraph, LangChain, Prisma, and MySQL.*