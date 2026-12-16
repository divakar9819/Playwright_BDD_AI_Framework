
import type { AIProvider } from "../AIProvider";

export class OpenAIProvider implements AIProvider {
  readonly name = "openai";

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
    format?: "json"
  ): Promise<string> {
    const baseUrl = this.options.baseUrl.replace(/\/$/, "");

    const response = await fetch(
      `${baseUrl}/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.options.apiKey}`,
          "Content-Type": "application/json"
        },
        signal: AbortSignal.timeout(this.options.timeoutMs),
        body: JSON.stringify({
          model: this.options.model,
          temperature: 0,
          messages: [
            {
              role: "user",
              content: prompt
            }
          ],
          ...(format === "json"
            ? {
                response_format: {
                  type: "json_object"
                }
              }
            : {})
        })
      }
    );

    if (!response.ok) {
      const details = await response.text();
      throw new Error(
        `OpenAI API error ${response.status}: ${details.slice(0, 500)}`
      );
    }

    const result = await response.json() as {
      choices?: Array<{
        message?: {
          content?: string | null;
        };
      }>;
    };

    const content = result.choices?.[0]?.message?.content;

    if (!content?.trim()) {
      throw new Error("OpenAI returned an empty response.");
    }

    return content.trim();
  }
}
