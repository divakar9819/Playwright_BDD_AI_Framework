
import { FailureAnalyzer } from "./FailureAnalyzer";

async function testFailureAnalyzer(): Promise<void> {
  const analyzer = new FailureAnalyzer();

  const failure = {
    scenarioName: "Valid user can log in",
    errorMessage:
      "AssertionError: Expected 'Welcome, QA User!' but received 'Welcome back!'",
    stackTrace:
      "at AutomationWorld.<anonymous> (src/steps/login.steps.ts:42:12)"
  };

  try {
    console.log("Analyzing Playwright test failure...\n");

    const analysis = await analyzer.analyze(failure);

    console.log("AI Failure Analysis:\n");

    console.log(JSON.stringify(analysis, null, 2));

  } catch (error) {
    console.error("Analysis failed:", error);
    process.exitCode = 1;
  }
}

testFailureAnalyzer();
