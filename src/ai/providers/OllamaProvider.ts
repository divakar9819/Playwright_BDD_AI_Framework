
import type { AIProvider } from "../AIProvider";

export class OllamaProvider implements AIProvider {
  readonly name = "ollama";

  constructor(
    private readonly options: {
      baseUrl: string;
      model: string;
      timeoutMs: number;
    }
  ) {}

  async generate(
    prompt: string,
    format?: "json"
  ): Promise<string> {
    const baseUrl = this.options.baseUrl.replace(/\/$/, "");

    const response = await fetch(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      signal: AbortSignal.timeout(this.options.timeoutMs),
      body: JSON.stringify({
        model: this.options.model,
        prompt,
        stream: false,
        ...(format ? { format } : {}),
        options: {
          temperature: 0
        }
      })
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(
        `Ollama API error ${response.status}: ${details.slice(0, 500)}`
      );
    }

    const result = await response.json() as {
      response?: string;
    };

    if (!result.response?.trim()) {
      throw new Error("Ollama returned an empty response.");
    }

    return result.response.trim();
  }
}
