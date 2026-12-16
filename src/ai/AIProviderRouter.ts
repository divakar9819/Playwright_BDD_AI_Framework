
import type { AIProvider } from "./AIProvider";

export class AIProviderRouter implements AIProvider {
  readonly name = "provider-router";

  constructor(
    private readonly providers: AIProvider[]
  ) {
    if (providers.length === 0) {
      throw new Error(
        "At least one AI provider must be configured."
      );
    }
  }

  async generate(
    prompt: string,
    format?: "json"
  ): Promise<string> {
    const failures: string[] = [];

    for (const provider of this.providers) {
      try {
        console.info(`[AI] Trying provider: ${provider.name}`);

        const result = await provider.generate(prompt, format);

        if (!result.trim()) {
          throw new Error("Provider returned an empty response.");
        }

        console.info(`[AI] Provider succeeded: ${provider.name}`);

        return result;
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : String(error);

        failures.push(`${provider.name}: ${message}`);

        console.warn(
          `[AI] Provider failed: ${provider.name} - ${message}`
        );
      }
    }

    throw new Error(
      `All configured AI providers failed. ${failures.join(" | ")}`
    );
  }
}
