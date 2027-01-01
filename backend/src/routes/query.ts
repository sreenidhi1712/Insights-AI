import { SCHEMA_JSON } from "../constants";
import { buildGraph } from "../graph";
import { QueryRequestSchema } from "../types/output-schema";
import { Request, Response } from 'express';

const graph = buildGraph();

export async function queryHandler(req: Request, res: Response): Promise<void> {
  const parse = QueryRequestSchema.safeParse(req.body);
  if (!parse.success) {
    res.status(400).json({
      error: 'Invalid request',
      details: parse.error.flatten(),
    });
    return;
  }

  const { question } = parse.data;
  const threadId = (req.headers['x-thread-id'] as string) || 'default';

  try {
    const finalState = await graph.invoke(
      {
        threadId,
        question,
        schemaJson: SCHEMA_JSON,
        step: 'start',
        validation: undefined,
        sql: undefined,
        verification: undefined,
        rows: undefined,
        execError: undefined,
        response: undefined,
        error: undefined,
      },
      { configurable: { thread_id: threadId } }
    );

    res.json({
      response: finalState.response,
      step: finalState.step,
      error: finalState.error ?? null,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: 'Agent execution failed', message });
  }
}
