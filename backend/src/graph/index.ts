import { END, MemorySaver, START, StateGraph } from "@langchain/langgraph";
import { AgentState } from "../types/state";
import { questionValidatorNode } from "../nodes/questionValidatorNode";
import { sqlGeneratorNode } from "../nodes/sqlGeneratorNode";
import { queryVerifierNode } from "../nodes/queryVerifierNode";
import { queryExecutorNode } from "../nodes/queryExecutorNode";
import { responseFormatterNode } from "../nodes/responseFormatterNode";

const stateSchema = {
  threadId: '',
  question: '',
  schemaJson: '',
  step: 'start',
  validation: undefined as unknown,
  sql: undefined as unknown,
  verification: undefined as unknown,
  rows: undefined as unknown,
  execError: undefined as unknown,
  response: undefined as unknown,
  error: undefined as unknown,
} as const;

export function buildGraph() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const builder: any = new StateGraph<AgentState>(
    { channels: stateSchema } as any
  );

  const validatorRouter: any = (state: AgentState) => {
    if (state.step === 'validated') return 'generator';
    return 'formatter';
  };

  const verifierRouter: any = (state: AgentState) => {
    if (state.step === 'verified') return 'executor';
    return 'formatter';
  };

  builder
    .addNode('validator', questionValidatorNode as any)
    .addNode('generator', sqlGeneratorNode as any)
    .addNode('verifier', queryVerifierNode as any)
    .addNode('executor', queryExecutorNode as any)
    .addNode('formatter', responseFormatterNode as any)
    .addEdge(START, 'validator')
    .addConditionalEdges('validator', validatorRouter)
    .addEdge('generator', 'verifier')
    .addConditionalEdges('verifier', verifierRouter)
    .addEdge('executor', 'formatter')
    .addEdge('formatter', END);

  return builder.compile({ checkpointer: new MemorySaver() });
}
