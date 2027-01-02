# Insights-AI — Backend

Node.js + Express Text-to-SQL agent. Receives a natural-language question, validates it, generates a safe `SELECT` query, verifies it against guardrails, executes it against a MySQL database, and formats the result for the frontend — all orchestrated by a LangGraph state graph.

MVP: read-only insights for a clinic/hospital example database.

---

## 📖 What it does

`POST /api/query` accepts `{ "question": "..." }` and runs a 5-node agent graph:

1. **Validator** — decides if the question is data-related, read-only, and answerable from the schema (or asks for clarification)
2. **Generator** — writes a single MySQL `SELECT` query
3. **Verifier** — LLM checks the query for safety plus schema binding
4. **Executor** — deterministic guardrail check → executes via Prisma → serializes rows (BigInt → Number)
5. **Formatter** — builds the structured response (`text` / `table` / `chart`) matching the frontend schema

The graph is compiled with `MemorySaver` checkpointer keyed by `threadId` (from the `x-thread-id` header, default `"default"`).

---

## 🛠️ Tech stack

| Layer | Technology | Version |
|---|---|---|
| Runtime | Node.js | 18+ |
| Framework | Express | 5.3 |
| Language | TypeScript | 5.6 (dev) |
| Agent orchestration | LangGraph + LangChain Core | 1.8 / 1.5 |
| LLM integration | @langchain/openai (`ChatOpenAI`) | 1.9 |
| Database / ORM | Prisma + MySQL | 5.22 |
| Validation | Zod | 4.6 |
| Dev runner | tsx | 4.23 |

---

## 📁 Project structure

```
backend/
├── .env              # local secrets (copy from .env.example; gitignored)
├── .env.example      # example environment variables
├── package.json
├── tsconfig.json
├── prisma/
│   ├── schema.prisma # Prisma data model (clinic/hospital example)
│   └── seed.sql      # seed data for departments, doctors, patients, appointments, prescriptions
└── src/
    ├── server.ts           # Express app: GET /health, POST /api/query, error handler
    ├── routes/query.ts     # request validation + graph invocation
    ├── graph/index.ts      # StateGraph: validator → generator → verifier → executor → formatter
    ├── model.ts            # ChatOpenAI LLM instance (MODEL_NAME, OPENAI_BASE_URL)
    ├── lib/db.ts           # PrismaClient singleton
    ├── constants/
    │   ├── index.ts           # SCHEMA_JSON exported to system prompts
    │   └── systemMessages.ts  # VALIDATOR / GENERATOR / VERIFIER / FORMATTER system prompts
    ├── helpers/
    │   ├── index.ts           # humanMessage / systemMessage helpers
    │   └── jsonhelper.ts      # extractJson / parseJson (strip markdown fences)
    ├── nodes/
    │   ├── questionValidatorNode.ts
    │   ├── sqlGeneratorNode.ts
    │   ├── queryVerifierNode.ts
    │   ├── queryExecutorNode.ts
    │   └── responseFormatterNode.ts
    ├── schema.json         # database schema supplied to every LLM prompt
    └── types/
        ├── index.ts           # NodeResult
        ├── state.ts           # AgentState, GraphStep, ValidationResult, VerificationResult
        └── output-schema.ts   # AgentResponseSchema (Zod), QueryRequestSchema
```

---

## 🧩 Component reference

### `server.ts` (`src/server.ts`)
Express app on `PORT` (default `4000`):
- `GET /health` → `{ status: "ok" }`
- `POST /api/query` → `queryHandler`
- Global 404 and 500 error handlers

### `routes/query.ts` (`src/routes/query.ts`)
- Validates body with `QueryRequestSchema` (`question`, 1–1000 chars)
- Reads `x-thread-id` header (default `"default"`)
- Invokes the compiled LangGraph with initial state + `schemaJson`
- Returns `{ response, step, error }`; 500 on agent failure

### `graph/index.ts` (`src/graph/index.ts`)
Builds and compiles the `StateGraph<AgentState>`:

```
START → validator
validator ──validated──▶ generator ──▶ verifier
validator ──else────────▶ formatter ──▶ END
verifier ──verified────▶ executor ──▶ formatter
verifier ──else─────────▶ formatter
```

Compiled with `new MemorySaver()` for per-thread checkpointing.

### Nodes (`src/nodes/`)

| Node | File | Responsibility |
|---|---|---|
| questionValidator | `questionValidatorNode.ts` | LLM decides `valid`, `intent` (`data`\|`general`\|`unclear`), optional `clarification` |
| sqlGenerator | `sqlGeneratorNode.ts` | LLM writes one MySQL `SELECT` (explicit columns, backticks, `LIMIT 100`) |
| queryVerifier | `queryVerifierNode.ts` | LLM checks safety: single SELECT, no `;`/comments/blocked keywords, schema-bound |
| queryExecutor | `queryExecutorNode.ts` | Deterministic guardrail check → `prisma.$queryRawUnsafe` → BigInt serialization |
| responseFormatter | `responseFormatterNode.ts` | LLM builds `AgentResponse` (text/table/chart); infers chart axes; Zod-parses output |

### `model.ts` (`src/model.ts`)
`ChatOpenAI` instance:
- `model`: `MODEL_NAME` (default `gpt-4o-mini`)
- `temperature`: `0`
- `baseURL`: `OPENAI_BASE_URL` (default `http://127.0.0.1:8082/v1`)
- `apiKey`: `OPENAI_API_KEY` (default `dummy-key`)

Works with any OpenAI-compatible chat-completions endpoint (local proxies, OpenAI, etc.).

### `lib/db.ts` (`src/lib/db.ts`)
Singleton `PrismaClient` attached to `globalThis` to avoid multiple clients in dev hot-reload. Query logging enabled when `PRISMA_LOG=true`.

### `types/`

| File | Exports |
|---|---|
| `state.ts` | `AgentState`, `GraphStep`, `ValidationResult`, `VerificationResult` |
| `output-schema.ts` | `AgentResponseSchema` (Zod), `QueryRequestSchema` (Zod), types `AgentResponse`, `QueryRequest` |
| `index.ts` | `NodeResult` = `Partial<AgentState>` |

---

## 🛡️ Guardrails

Two layers protect the database:

**1. LLM verifier** (`queryVerifierNode` + `VERIFIER_SYSTEM`)
- Single `SELECT` only (case-insensitive, trimmed)
- No `;`, no comments (`--`, `/* */`), no multiple statements
- Blocked keywords anywhere: `INSERT`, `UPDATE`, `DELETE`, `DROP`, `ALTER`, `TRUNCATE`, `CREATE`, `REPLACE`, `GRANT`, `LOAD`, `INTO OUTFILE`, `INTO DUMPFILE`, `SLEEP`, `BENCHMARK`
- Every table/column must exist in `schema.json`; joins must match real foreign keys

**2. Deterministic executor check** (`queryExecutorNode`)
- Statement must start with `SELECT`
- No `;` followed by more SQL
- No SQL comments
- No blocked keywords (regex, case-insensitive)

If either layer rejects the query, execution stops and an error/clarification is returned — the database is never written to.

---

## 🗄️ Database schema (clinic/hospital example)

Tables in `prisma/schema.prisma` + `seed.sql`:

| Table | Columns | Relations |
|---|---|---|
| `departments` | `id`, `name` | has many `doctors` |
| `doctors` | `id`, `name`, `specialization`, `departmentId` | belongs to `department`; has many `appointments` |
| `patients` | `id`, `name`, `age`, `gender`, `phone` | has many `appointments` |
| `appointments` | `id`, `patientId`, `doctorId`, `appointmentDate`, `status`, `reason?` | belongs to `patient`/`doctor`; has many `prescriptions` |
| `prescriptions` | `id`, `appointmentId`, `medicine`, `dosage?`, `instructions?` | belongs to `appointment` |

`schema.json` (in `src/`) is the machine-readable version injected into every system prompt so the LLM knows the real tables and columns.

### Seed the database

```bash
# 1. Create the database (adjust credentials to match your .env)
mysql -u root -p -e "CREATE DATABASE clinic_db;"

# 2. Load seed data
mysql -u root -p clinic_db < prisma/seed.sql
```

---

## ⚙️ Setup

### Prerequisites
- Node.js 18+
- MySQL 8 (local or remote)
- An OpenAI-compatible chat-completions endpoint (defaults to `http://127.0.0.1:8082/v1`)

### Install

```bash
cd backend
cp .env.example .env
# Edit .env: DATABASE_URL, OPENAI_API_KEY, OPENAI_BASE_URL, MODEL_NAME, PORT

npm install
npx prisma generate
```

### Run

```bash
npm run dev   # tsx watch src/server.ts  → http://localhost:4000
npm run build # tsc
npm start     # node dist/src/server.js
```

### Prisma commands

```bash
npm run prisma        # prisma CLI
npx prisma generate   # regenerate Prisma client after schema changes
npx prisma studio     # open Prisma Studio (GUI for the DB)
```

### Environment variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `4000` | HTTP server port |
| `DATABASE_URL` | `mysql://root:root@localhost:3306/clinic_db` | Prisma/MySQL connection string |
| `OPENAI_API_KEY` | `dummy-key` | LLM API key |
| `OPENAI_BASE_URL` | `http://127.0.0.1:8082/v1` | OpenAI-compatible base URL |
| `MODEL_NAME` | `claude-haiku-5-5` | Chat model name |
| `PRISMA_LOG` | `false` | `true` enables Prisma query logging |

Create `.env` from `.env.example` and fill in your values. `.env` is gitignored.

---

## 🔄 Request flow (example)

```
Client: "How many appointments does Cardiology have?"
        │
        ▼
POST /api/query  { question, threadId: "default" }
        │
        ▼
┌─────────────────┐
│ Validator node  │── intent=data, valid=true → step=validated
└─────────────────┘
        │
        ▼
┌─────────────────┐
│ Generator node  │── SELECT COUNT(*) ... → step=sql-generated
└─────────────────┘
        │
        ▼
┌─────────────────┐
│ Verifier node   │── safe=true → step=verified
└─────────────────┘
        │
        ▼
┌─────────────────┐
│ Executor node   │── rows=[{ count: 12 }] → step=executed
└─────────────────┘
        │
        ▼
┌─────────────────┐
│ Formatter node  │── { type:'text', answer:'Cardiology has 12 appointments', sql:... }
└─────────────────┘
        │
        ▼
Client receives { response, step: 'done', error: null }
```

If validation fails, the graph short-circuits to the formatter with a clarification message. If verification fails, it also goes to the formatter with an error.

---

## 📸 Screenshots

MVP screenshots:

<img src="../assets/Insights-AI-MVP1.jpeg" alt="Chat UI" width="600" />
<img src="../assets/Insights-AI-MVP2.jpeg" alt="Table output" width="600" />
<img src="../assets/Insights-AI-MVP4.jpeg" alt="Bar chart" width="600" />
<img src="../assets/Insights-AI-MVP3.jpeg" alt="Pie chart" width="600" />

---

## 🔗 Related

- [Project README](../README.md) — monorepo overview, MVP status, roadmap
- [Frontend README](../Frontend/README.md) — React chat UI, components, setup