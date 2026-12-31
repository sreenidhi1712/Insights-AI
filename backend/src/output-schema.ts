import { z } from 'zod';

export const ChartTypeSchema = z.enum(['bar', 'line', 'pie']);

export const OutputTypeSchema = z.enum(['text', 'table', 'chart']);

export const ChartSpecSchema = z.object({
  type: ChartTypeSchema,
  xColumn: z.string(),
  yColumn: z.string(),
  title: z.string(),
});

export const AgentResponseSchema = z.object({
  type: OutputTypeSchema,
  answer: z.string().describe('Plain-language answer for the user'),
  columns: z.array(z.string()).optional().describe('Column names for table/chart'),
  data: z.array(z.record(z.string(), z.unknown())).optional().describe('Row data'),
  sql: z.string().optional().describe('Executed SELECT query (transparency only)'),
  chart: ChartSpecSchema.partial().optional().describe('Present ONLY when the user asked for a graph'),
  humanIntervention: z.boolean().default(false),
  clarification: z.string().optional(),
  error: z.string().optional(),
});

export type AgentResponse = z.infer<typeof AgentResponseSchema>;

export const QueryRequestSchema = z.object({
  question: z.string().min(1).max(1000),
});

export type QueryRequest = z.infer<typeof QueryRequestSchema>;
