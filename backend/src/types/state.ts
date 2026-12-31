import { AgentResponse } from '../output-schema';

export type GraphStep =
  | 'start'
  | 'validated'
  | 'sql-generated'
  | 'verified'
  | 'executed'
  | 'done'
  | 'needs-clarification'
  | 'rejected';

export interface ValidationResult {
  valid: boolean;
  intent: 'data' | 'general' | 'unclear';
  reason?: string | null;
  clarification?: string | null;
}

export interface VerificationResult {
  safe: boolean;
  violations: string[];
}

export interface AgentState {
  threadId: string;
  question: string;
  schemaJson: string;
  step: GraphStep;

  validation?: ValidationResult;
  sql?: string;
  verification?: VerificationResult;
  rows?: Record<string, unknown>[];
  execError?: string;
  response?: AgentResponse;
  error?: string;
}
