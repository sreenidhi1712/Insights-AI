export interface ChartSpec {
  type: 'bar' | 'line' | 'pie';
  xColumn: string;
  yColumn: string;
  title: string;
}

export interface AgentResponse {
  type: 'text' | 'table' | 'chart';
  answer: string;
  columns?: string[];
  data?: Record<string, unknown>[];
  sql?: string;
  chart?: Partial<ChartSpec>;
  humanIntervention?: boolean;
  clarification?: string;
  error?: string;
}

export interface QueryResponse {
  response: AgentResponse;
  step: string;
  error: string | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  response?: AgentResponse;
  createdAt: Date;
}
