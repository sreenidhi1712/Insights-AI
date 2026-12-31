import { VERIFIER_SYSTEM } from "../constants/systemMessages";
import { humanMessage, systemMessage } from "../helpers";
import { parseJson } from "../helpers/jsonhelper";
import model from "../model";
import { NodeResult } from "../types";
import { AgentState } from "../types/state";

export async function queryVerifierNode(state: AgentState): Promise<NodeResult> {
  const resp = await model.invoke([
    systemMessage(VERIFIER_SYSTEM),
    humanMessage(`sql: ${state.sql}\noriginalQuestion: ${state.question}`),
  ]);
  const text = typeof resp.content === 'string' ? resp.content : String(resp.content);
  const parsed = parseJson<{ safe: boolean; violations: string[] }>(text, 'queryVerifier');
  console.log('Query Verifier Result:', parsed);
  return { step: parsed.safe ? 'verified' : 'rejected', verification: parsed };
}