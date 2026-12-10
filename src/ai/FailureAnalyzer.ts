
import { OllamaClient } from "./OllamaClient";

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
  private readonly ollama: OllamaClient;

  constructor(ollama = new OllamaClient()) {
    this.ollama = ollama;
  }

  async analyze(failure: TestFailure): Promise<FailureAnalysis> {
    const prompt = `
You are a senior SDET and Playwright automation debugging expert.

Your task is to analyze the actual test failure and provide a specific diagnosis.

SCENARIO:
${failure.scenarioName}

ERROR MESSAGE:
${failure.errorMessage}

STACK TRACE:
${failure.stackTrace ?? "Not available"}

FAILURE CLASSIFICATION RULES:

1. ASSERTION_FAILURE:
   Use when expected and actual values are different.
   Example: Expected "Welcome, QA User!" but received "Welcome back!"

2. LOCATOR_FAILURE:
   Use when Playwright cannot find an element or a locator does not match.

3. TIMEOUT:
   Use when an operation exceeds its configured timeout.

4. NETWORK_ERROR:
   Use when a network request or connection fails.

5. APPLICATION_ERROR:
   Use only when evidence explicitly indicates an application-side exception,
   HTTP 5xx response, or internal server error.

6. UNKNOWN:
   Use when there is insufficient evidence.

ROOT CAUSE INSTRUCTIONS:
- Read the complete error message carefully.
- Identify the actual difference between expected and actual values.
- Explain what specifically caused the test to fail.
- Never return a generic explanation if specific evidence is available.
- Never invent application errors.

SUGGESTED FIX INSTRUCTIONS:
- Recommend a practical action based on the error.
- For assertion failures, investigate whether the expected value,
  actual application behavior, or test data is incorrect.
- Do not recommend changing assertions simply to make tests pass.
- Do not suggest changing locators unless locator evidence exists.

CONFIDENCE:
- Return a number between 0 and 100.
- Use lower confidence when evidence is insufficient.

Return ONLY valid JSON in this exact structure:

{
  "failureType": "ASSERTION_FAILURE",
  "rootCause": "Specific explanation based on the supplied error",
  "suggestedFix": "Specific recommended debugging action",
  "confidence": 95
}
`;

    const response = await this.ollama.generate(prompt, "json");

    const analysis = JSON.parse(response) as FailureAnalysis;

    this.validateAnalysis(analysis);

    return analysis;
  }

  private validateAnalysis(analysis: FailureAnalysis): void {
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
