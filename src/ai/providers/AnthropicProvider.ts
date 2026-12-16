
import type { AIProvider } from "../AIProvider";

export class AnthropicProvider implements AIProvider {
  readonly name = "anthropic";

  constructor(
    private readonly options: {
      apiKey: string;
      model: string;
      baseUrl: string;
      timeoutMs: number;
    }
  ) {}

  async generate(
    prompt: string,
    _format?: "json"
  ): Promise<string> {
    const baseUrl = this.options.baseUrl.replace(/\/$/, "");

    const response = await fetch(`${baseUrl}/messages`, {
      method: "POST",
      headers: {
        "x-api-key": this.options.apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json"
      },
      signal: AbortSignal.timeout(this.options.timeoutMs),
      body: JSON.stringify({
        model: this.options.model,
        max_tokens: 2048,
        temperature: 0,
        messages: [
          {
            role: "user",
            content: prompt
          }
        ]
      })
    });

    if (!response.ok) {
      const details = await response.text();
      throw new Error(
        `Anthropic API error ${response.status}: ${details.slice(0, 500)}`
      );
    }

    const result = await response.json() as {
      content?: Array<{
        type: string;
        text?: string;
      }>;
    };

    const content = result.content?.find(
      item => item.type === "text"
    )?.text;

    if (!content?.trim()) {
      throw new Error("Anthropic returned an empty response.");
    }

    return content.trim();
  }
}
