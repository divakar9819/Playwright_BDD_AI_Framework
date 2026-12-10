
import { OllamaClient } from "./OllamaClient";
import type {
  FailureAnalysis,
  FailureType
} from "./types/FailureAnalysis";

const allowedFailureTypes: FailureType[] = [
  "ASSERTION_FAILURE",
  "LOCATOR_FAILURE",
  "TIMEOUT",
  "NETWORK_ERROR",
  "APPLICATION_ERROR",
  "UNKNOWN"
];

async function testFailureAnalysis(): Promise<void> {
  const ollama = new OllamaClient();

  const prompt = `
You are an expert Playwright automation engineer.

Analyze the following test failure.

Expected value: Welcome, QA User!
Actual value: Welcome back!

Important classification rules:

1. ASSERTION_FAILURE:
   Use when actual and expected values do not match.

2. LOCATOR_FAILURE:
   Use only when an element cannot be found or located.

3. TIMEOUT:
   Use when an operation exceeds its allowed time.

4. NETWORK_ERROR:
   Use for network or connection failures.

5. APPLICATION_ERROR:
   Use when the application itself throws an error.

6. UNKNOWN:
   Use when the failure cannot be classified.

For this example, the correct category is ASSERTION_FAILURE.

Return only a valid JSON object.
Do not include explanations, Markdown, or code fences.

Use exactly these properties:

{
  "failureType": "ASSERTION_FAILURE",
  "rootCause": "Expected and actual messages do not match.",
  "suggestedFix": "Investigate why the application returned a different message.",
  "confidence": 95
}

The confidence must be a number between 0 and 100.
`;

  try {
    console.log("Sending failure details to Ollama...");

    const response = await ollama.generate(prompt, "json");

    console.log("\nRaw AI response:\n", response);

    const analysis = JSON.parse(response) as FailureAnalysis;

    if (!allowedFailureTypes.includes(analysis.failureType)) {
      throw new Error("Invalid failure type returned by AI.");
    }

    if (
      typeof analysis.rootCause !== "string" ||
      typeof analysis.suggestedFix !== "string" ||
      typeof analysis.confidence !== "number" ||
      !Number.isFinite(analysis.confidence) ||
      analysis.confidence < 0 ||
      analysis.confidence > 100
    ) {
      throw new Error("Invalid AI analysis structure.");
    }

    console.log("\nStructured AI analysis:\n");
    console.log(JSON.stringify(analysis, null, 2));

  } catch (error) {
    console.error("Failure analysis failed:", error);
    process.exitCode = 1;
  }
}

testFailureAnalysis();
