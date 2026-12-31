import { prisma } from "../lib/db";
import { NodeResult } from "../types";
import { AgentState } from "../types/state";

const BLOCKED = /\b(insert|update|delete|drop|alter|truncate|create|replace|grant|load|into\s+(out|dump)file|sleep|benchmark)\b/i;
const HAS_SEMICOLON = /;\s*\S/;
const HAS_COMMENT = /--|\/\*|\*\//;

function deterministicCheck(sql: string): { ok: boolean; violations: string[] } {
  const violations: string[] = [];
  const trimmed = sql.trim();
  if (!/^select\b/i.test(trimmed)) violations.push('statement must start with SELECT');
  if (HAS_SEMICOLON.test(trimmed)) violations.push('multiple statements / semicolon detected');
  if (HAS_COMMENT.test(trimmed)) violations.push('SQL comments not allowed');
  if (BLOCKED.test(trimmed)) violations.push('blocked keyword detected');
  return { ok: violations.length === 0, violations };
}

/**
 * MySQL driver can return BigInt for COUNT(*) / BIGINT columns.
 * JSON.stringify can't serialize BigInt, so convert them to numbers before
 * handing rows to the formatter / frontend.
 */
function serializeValue(v: unknown): unknown {
  if (typeof v === 'bigint') return Number(v);
  if (Array.isArray(v)) return v.map(serializeValue);
  if (v !== null && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries(v)) out[k] = serializeValue(val);
    return out;
  }
  return v;
}

function serializeRows(rows: unknown[]): Record<string, unknown>[] {
  return rows.map((r) => serializeValue(r) as Record<string, unknown>);
}

export async function queryExecutorNode(state: AgentState): Promise<NodeResult> {
  const sql = state.sql!;
  const check = deterministicCheck(sql);
  if (!check.ok) {
    console.log('Query Rejected:',  { step: 'rejected', execError: 'Rejected by guardrails: ' + check.violations.join(', ') });
    return { step: 'rejected', execError: 'Rejected by guardrails: ' + check.violations.join(', ') };
  }

  try {
    const rows = await prisma.$queryRawUnsafe(sql);
    return { step: 'executed', rows: serializeRows(rows as unknown[]) };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    return { step: 'executed', execError: message };
  }
}