
import type { AIProvider } from "../src/ai/AIProvider";
import { AIProviderRouter } from "../src/ai/AIProviderRouter";

class FakeProvider implements AIProvider {
  constructor(
    public readonly name: string,
    private readonly shouldFail: boolean
  ) {}

  async generate(): Promise<string> {
    if (this.shouldFail) {
      throw new Error(`${this.name} simulated failure`);
    }

    return `${this.name} success`;
  }
}

async function main(): Promise<void> {
  console.log("\nTest 1: Primary provider succeeds");

  const primaryRouter = new AIProviderRouter([
    new FakeProvider("primary", false),
    new FakeProvider("fallback", false)
  ]);

  const primaryResult = await primaryRouter.generate("test");

  if (primaryResult !== "primary success") {
    throw new Error("Primary provider test failed.");
  }

  console.log("PASS: Primary provider selected.");

  console.log("\nTest 2: Primary fails, fallback succeeds");

  const fallbackRouter = new AIProviderRouter([
    new FakeProvider("primary", true),
    new FakeProvider("fallback", false)
  ]);

  const fallbackResult = await fallbackRouter.generate("test");

  if (fallbackResult !== "fallback success") {
    throw new Error("Fallback test failed.");
  }

  console.log("PASS: Automatic fallback works.");

  console.log("\nTest 3: All providers fail");

  const failureRouter = new AIProviderRouter([
    new FakeProvider("primary", true),
    new FakeProvider("fallback", true)
  ]);

  let allFailed = false;

  try {
    await failureRouter.generate("test");
  } catch (error) {
    allFailed =
      error instanceof Error &&
      error.message.includes("All configured AI providers failed");
  }

  if (!allFailed) {
    throw new Error("All-providers-failed test failed.");
  }

  console.log("PASS: All-provider failure handled correctly.");

  console.log("\nAll routing verification tests passed.");
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
