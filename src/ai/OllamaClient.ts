
import { OllamaProvider } from "./providers/OllamaProvider";

export class OllamaClient extends OllamaProvider {
  constructor(
    baseUrl =
      process.env.OLLAMA_BASE_URL ||
      "http://127.0.0.1:11434",

    model =
      process.env.OLLAMA_MODEL ||
      "llama3.2:1b"
  ) {
    super({
      baseUrl,
      model,
      timeoutMs: Number(
        process.env.AI_TIMEOUT_MS || 30_000
      )
    });
  }
}
