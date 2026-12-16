
import type { AIProvider } from "./AIProvider";
import { createAIProvider } from "./AIProviderFactory";

import type {
  FailureAnalysis,
  FailureType
} from "./types/FailureAnalysis";

export interface TestFailure {
  scenarioName: string;
  errorMessage: string;
  stackTrace?: string;
}

const allowedFailureTypes: FailureType[] = [
  "ASSERTION_FAILURE",
  "LOCATOR_FAILURE",
  "TIMEOUT",
  "NETWORK_ERROR",
  "APPLICATION_ERROR",
  "UNKNOWN"
];

export class FailureAnalyzer {
  private readonly provider: AIProvider;

  constructor(provider?: AIProvider) {
    this.provider = provider ?? createAIProvider();
  }

  async analyze(
    failure: TestFailure
  ): Promise<FailureAnalysis> {
    const prompt = `
You are a senior SDET and Playwright automation debugging expert.

Analyze the actual test failure and provide a specific diagnosis.

SCENARIO:
${failure.scenarioName}

ERROR MESSAGE:
${failure.errorMessage}

STACK TRACE:
${failure.stackTrace ?? "Not available"}

CLASSIFICATION RULES:

1. ASSERTION_FAILURE:
Expected and actual values differ.

2. LOCATOR_FAILURE:
Playwright cannot find an element or locator.

3. TIMEOUT:
An operation exceeds its configured timeout.

4. NETWORK_ERROR:
A network request or connection fails.

5. APPLICATION_ERROR:
Use only when evidence indicates an application-side
exception, HTTP 5xx response, or internal server error.

6. UNKNOWN:
Insufficient evidence.

ROOT CAUSE:
- Explain the actual cause using supplied evidence.
- Never invent application errors.
- Avoid generic explanations when specific evidence exists.

SUGGESTED FIX:
- Recommend a practical debugging action.
- Do not suggest changing assertions or locators without evidence.

CONFIDENCE:
Return a number between 0 and 100.

Return ONLY valid JSON in this exact structure:

{
  "failureType": "ASSERTION_FAILURE",
  "rootCause": "Specific explanation",
  "suggestedFix": "Specific recommended action",
  "confidence": 95
}
`;

    const response = await this.provider.generate(
      prompt,
      "json"
    );

    const analysis = JSON.parse(response) as FailureAnalysis;

    this.validateAnalysis(analysis);

    return analysis;
  }

  private validateAnalysis(
    analysis: FailureAnalysis
  ): void {
    if (!analysis || typeof analysis !== "object") {
      throw new Error("AI returned an invalid analysis object.");
    }

    if (!allowedFailureTypes.includes(analysis.failureType)) {
      throw new Error("AI returned an invalid failure type.");
    }

    if (
      typeof analysis.rootCause !== "string" ||
      !analysis.rootCause.trim()
    ) {
      throw new Error("AI returned an invalid root cause.");
    }

    if (
      typeof analysis.suggestedFix !== "string" ||
      !analysis.suggestedFix.trim()
    ) {
      throw new Error("AI returned an invalid suggested fix.");
    }

    if (
      typeof analysis.confidence !== "number" ||
      !Number.isFinite(analysis.confidence) ||
      analysis.confidence < 0 ||
      analysis.confidence > 100
    ) {
      throw new Error("AI returned an invalid confidence score.");
    }
  }
}
