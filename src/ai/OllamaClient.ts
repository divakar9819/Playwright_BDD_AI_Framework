
export class OllamaClient {
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(
    baseUrl = "http://localhost:11434",
    model = "llama3.2:1b"
  ) {
    this.baseUrl = baseUrl;
    this.model = model;
  }

  async generate(
    prompt: string,
    format?: "json"
  ): Promise<string> {
    const response = await fetch(
      `${this.baseUrl}/api/generate`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: this.model,
          prompt,
          stream: false,
          ...(format ? { format } : {}),
          options: {
            temperature: 0
          }
        })
      }
    );

    if (!response.ok) {
      throw new Error(
        `Ollama API failed: ${response.status} ${response.statusText}`
      );
    }

    const result = await response.json() as {
      response?: string;
    };

    if (!result.response) {
      throw new Error("Ollama returned an empty response.");
    }

    return result.response.trim();
  }
}
