import { GENERATOR_SYSTEM } from "../constants/systemMessages";
import { humanMessage, systemMessage } from "../helpers";
import { parseJson } from "../helpers/jsonhelper";
import model from "../model";
import { NodeResult } from "../types";
import { AgentState } from "../types/state";


export async function sqlGeneratorNode(state: AgentState): Promise<NodeResult> {
  const resp = await model.invoke([
    systemMessage(GENERATOR_SYSTEM),
    humanMessage(`question: ${state.question}`),
  ]);
  const text = typeof resp.content === 'string' ? resp.content : String(resp.content);
  const parsed = parseJson<{
    sql: string;
    explanation?: string | null;
    parameters?: unknown[] | null;
  }>(text, 'sqlGenerator');
  console.log('SQL Generator Result:', parsed);
  return { step: 'sql-generated', sql: parsed.sql };
}