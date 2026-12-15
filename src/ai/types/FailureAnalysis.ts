export type FailureType =
  | "ASSERTION_FAILURE"
  | "LOCATOR_FAILURE"
  | "TIMEOUT"
  | "NETWORK_ERROR"
  | "APPLICATION_ERROR"
  | "UNKNOWN";

export interface FailureAnalysis {
  failureType: FailureType;
  rootCause: string;
  suggestedFix: string;
  confidence: number;
}
