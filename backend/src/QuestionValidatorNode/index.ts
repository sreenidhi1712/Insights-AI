import { humanMessage,  systemMessage } from "../helpers/index";
import { AgentState, GraphStep } from "../types/state";
import model from "../model";
import { parseJson } from "../helpers/jsonhelper";
import {SCHEMA_JSON} from "../constants/index";
import { NodeResult } from "../types";

const VALIDATOR_SYSTEM = `You are the input guard of a Text-to-SQL agent. Decide whether the user's question is safe and answerable from the schema.

Inputs: question + schemaJson (below).

Rules:
- intent: 'data' | 'general' | 'unclear'
- valid: true only if the question maps to real tables/columns and is read-only, non-manipulative.
- valid: false for write operations (insert/update/delete/drop...), arbitrary SQL, or anything outside the schema.
- intent === 'unclear' means ambiguous / missing info -> ask the user (human-in-the-loop).
- Never generate SQL here. Output strict JSON only.

Output JSON: { "valid": boolean, "intent": "data" | "general" | "unclear", "reason": string|null, "clarification": string|null }

Schema JSON:
${SCHEMA_JSON}`;

export async function questionValidatorNode(state: AgentState): Promise<NodeResult> {
  const resp = await model.invoke([
    systemMessage(VALIDATOR_SYSTEM),
    humanMessage(`question: ${state.question}`),
  ]);
  const text = typeof resp.content === 'string' ? resp.content : String(resp.content);
  const parsed = parseJson<{
    valid: boolean;
    intent: 'data' | 'general' | 'unclear';
    reason?: string | null;
    clarification?: string | null;
  }>(text, 'questionValidator');

  let step: GraphStep = 'rejected';
  if (parsed.valid && parsed.intent === 'data') step = 'validated';
  else if (parsed.intent === 'unclear') step = 'needs-clarification';
  else step = 'rejected';

  return {
    step,
    validation: parsed,
    ...(parsed.clarification ? { error: parsed.clarification } : {}),
  };
}