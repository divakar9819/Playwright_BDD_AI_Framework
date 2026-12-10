import { OllamaClient } from "./OllamaClient";

async function testOllama(): Promise<void> {
  const ollama = new OllamaClient();

  const prompt = `
You are an expert QA automation engineer.

Explain in simple words:
What is a Playwright test failure?

Give your answer in 3 bullet points.
`;

  try {
    console.log("Sending request to Ollama...");

    const result = await ollama.generate(prompt);

    console.log("\nAI Response:\n");
    console.log(result);
  } catch (error) {
    console.error("Ollama test failed:", error);
    process.exitCode = 1;
  }
}

testOllama();
