# Insights-AI — Frontend

React + Vite chat UI for the Insights-AI Text-to-SQL agent. Users ask questions about their database in plain language and receive answers as text, tables, or charts (bar / line / pie).

---

## 📖 What it does

The frontend is a single-page chat application:

1. **User types a question** (e.g. *"How many appointments does Cardiology have?"*)
2. **Frontend sends it** to the backend `POST /api/query` endpoint
3. **Backend agent** validates, generates, verifies, executes, and formats a response
4. **Frontend renders** the response:
   - **Text** — plain-language answer
   - **Table** — columns + rows, with row count
   - **Chart** — bar, line, or pie chart (recharts), with auto-inferred axes when the backend doesn't specify them
5. **Transparency chips** show whether the response needed clarification, errored, or include the executed SQL

---

## 🛠️ Tech stack

| Layer | Technology | Version |
|---|---|---|
| Framework | React | 18.3 |
| Build tool | Vite | 5.4 |
| Language | TypeScript | 5.6 |
| UI components | Material UI (MUI) | 6.1 |
| Icons | @mui/icons-material | 6.1 |
| Charts | Recharts | 2.13 |
| Runtime validation | Zod | 3.24 |

---

## 📁 Project structure

```
Frontend/
├── index.html
├── vite.config.ts          # Vite dev server; proxies /api → http://localhost:4000
├── tsconfig.json / tsconfig.node.json
├── package.json
├── public/
└── src/
    ├── main.tsx            # React entry point
    ├── index.css           # Global styles
    ├── App.tsx             # Renders <Chat />
    ├── components/
    │   ├── Chat.tsx            # Chat shell: message list + input, thread state
    │   ├── InputBox.tsx        # Message input form with send button + loading state
    │   ├── Message.tsx         # Renders one message: user bubble / agent bubble + chips + body
    │   ├── TableView.tsx       # Renders tabular results (MUI Table) with row count
    │   └── ChartView.tsx       # Renders bar / line / pie charts via Recharts
    ├── services/
    │   └── api.ts            # askQuestion() — POST /api/query with Zod response validation
    └── types/
        └── index.ts          # ChatMessage, AgentResponse, ChartSpec, QueryResponse
```

---

## 🧩 Component reference

### `App.tsx` (`src/App.tsx`)
Root component. Renders `<Chat />`. No props.

### `Chat.tsx` (`src/components/Chat.tsx`)
The main chat surface.
- Holds `messages` state (`ChatMessage[]`), `loading` state, and a per-session `threadId` (`thread-${Date.now()}`)
- `handleAsk(question)` appends the user message, calls `askQuestion()`, appends the agent message with the full `response` object, and handles errors with a fallback agent message
- Renders an empty-state prompt when no messages exist

### `InputBox.tsx` (`src/components/InputBox.tsx`)
Sticky bottom input form.
- `TextField` bound to local value
- Send `IconButton` (shows `CircularProgress` while loading)
- Disabled while loading or empty
- Props: `onAsk(question: string)`, `loading: boolean`, `disabled?: boolean`

### `Message.tsx` (`src/components/Message.tsx`)
Renders one chat message.
- User messages: right-aligned, MUI primary bubble
- Agent messages: left-aligned paper bubble
- Shows:
  - Executed SQL (caption, when present)
  - Chips: `response`, `needs clarification` (warning), `error` (error)
  - Clarification box (when `humanIntervention`)
  - Error box (when `error`)
  - Otherwise: answer text, then `TableView` (type `table`) or `ChartView` (type `chart`)
- Props: `message: { role, content, response? }`

### `TableView.tsx` (`src/components/TableView.tsx`)
Renders query rows in a MUI `Table`.
- Props: `columns: string[]`, `data: Record<string, unknown>[]`, `sql?: string`
- Shows the SQL line, header row, body rows, and a "N row(s) returned" caption

### `ChartView.tsx` (`src/components/ChartView.tsx`)
Renders charts with Recharts inside a `ResponsiveContainer`.
- Supports `bar`, `line`, `pie` types
- Coerces y-column values to numbers (SQL backends often serialize numerics as strings)
- Defensive empty states: no data, missing columns, columns not found in data
- Props: `data`, `chartSpec: { type?, xColumn?, yColumn?, title? }`

### `api.ts` (`src/services/api.ts`)
- `API_BASE` — defaults to `/api` (Vite dev proxy → `http://localhost:4000`); overridable via `VITE_API_BASE`
- `askQuestion(question, threadId?)` — `POST /api/query` with `{ question, threadId }`; validates response with Zod (`QueryResponseSchema`)
- Exported type: `QueryResponse`

### `types/index.ts` (`src/types/index.ts`)
Shared TypeScript interfaces:
- `ChartSpec` — `{ type, xColumn, yColumn, title }`
- `AgentResponse` — `{ type, answer, columns?, data?, sql?, chart?, humanIntervention?, clarification?, error? }`
- `QueryResponse` — `{ response, step, error }`
- `ChatMessage` — `{ id, role, content, response?, createdAt }`

---

## 🔄 Data flow

```
User types question
        │
        ▼
┌───────────────┐
│  Chat.tsx     │  handleAsk() → appends user message
└───────────────┘
        │
        ▼
┌───────────────┐
│   api.ts      │  POST /api/query  { question, threadId }
└───────────────┘
        │  HTTP (Vite proxy /api → http://localhost:4000)
        ▼
┌───────────────┐
│  Backend      │  LangGraph agent → { response, step, error }
│  (agent API)  │
└───────────────┘
        │
        ▼
┌───────────────┐
│   Chat.tsx    │  appends agent message with response object
└───────────────┘
        │
        ▼
┌───────────────┐
│  Message.tsx  │  renders answer / table / chart + chips
└───────────────┘
```

---

## ⚙️ Setup

### Prerequisites
- Node.js 18+
- Backend running on `http://localhost:4000` (see [../backend/README.md](../backend/README.md))

### Install

```bash
cd Frontend
npm install
```

### Run (development)

```bash
npm run dev        # http://localhost:5173
```

Vite proxies `/api` to `http://localhost:4000`, so no CORS configuration is needed in development.

### Build

```bash
npm run build      # tsc + vite build → dist/
npm run preview    # preview the production build locally
```

### Environment variables

| Variable | Default | Description |
|---|---|---|
| `VITE_API_BASE` | `/api` | Base URL for the backend API |

Create a `.env` file in `Frontend/` if you need to point at a different backend host:

```env
VITE_API_BASE=http://localhost:4000/api
```

---

## 🔒 Guardrails enforced by the backend (context for the UI)

The frontend renders whatever the backend returns, but the backend guarantees:

- Only read-only `SELECT` queries reach the database
- No `;`, comments, or multiple statements
- Write keywords (`INSERT`, `UPDATE`, `DELETE`, `DROP`, …) are blocked
- Complex SQL such as CTEs and views is not allowed in the MVP

When a query is rejected or needs clarification, the frontend shows the clarification/error message instead of a chart or table.

---

## 📸 Screenshots

MVP screenshots:

<img src="../assets/Insights-AI-MVP1.jpeg" alt="Chat UI" width="600" />
<img src="../assets/Insights-AI-MVP2.jpeg" alt="Table output" width="600" />
<img src="../assets/Insights-AI-MVP4.jpeg" alt="Bar chart" width="600" />
<img src="../assets/Insights-AI-MVP3.jpeg" alt="Pie chart" width="600" />

---

## 🔗 Related

- [Backend README](../backend/README.md) — agent graph, API routes, guardrails, database setup
- [Project README](../README.md) — monorepo overview, MVP status, roadmap