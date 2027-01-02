import { z } from 'zod';

const API_BASE = (import.meta as { env?: { VITE_API_BASE?: string } }).env?.VITE_API_BASE || '/api';

const QueryResponseSchema = z.object({
  response: z.object({
    type: z.enum(['text', 'table', 'chart']),
    answer: z.string(),
    columns: z.array(z.string()).optional(),
    data: z.array(z.record(z.string(), z.unknown())).optional(),
    sql: z.string().optional(),
    chart: z
      .object({
        type: z.enum(['bar', 'line', 'pie']),
        xColumn: z.string().optional(),
        yColumn: z.string().optional(),
        title: z.string().optional(),
      })
      .optional(),
    humanIntervention: z.boolean().optional(),
    clarification: z.string().optional(),
    error: z.string().optional(),
  }),
  step: z.string(),
  error: z.string().optional().nullable(),
});

export type QueryResponse = z.infer<typeof QueryResponseSchema>;

export async function askQuestion(
  question: string,
  threadId?: string
): Promise<QueryResponse> {
  const res = await fetch(`${API_BASE}/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      question,
      ...(threadId ? { threadId } : {}),
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API error ${res.status}: ${text}`);
  }

  const json = await res.json();
  return QueryResponseSchema.parse(json);
}
