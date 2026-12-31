import { humanMessage,  systemMessage } from "../helpers/index";
import { AgentState, GraphStep } from "../types/state";
import model from "../model";
import { parseJson } from "../helpers/jsonhelper";
import { NodeResult } from "../types";
import { VALIDATOR_SYSTEM } from "../constants/systemMessages";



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