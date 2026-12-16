
import "dotenv/config";

import type { AIProvider } from "./AIProvider";
import { AIProviderRouter } from "./AIProviderRouter";

import { OllamaProvider } from "./providers/OllamaProvider";
import { OpenAIProvider } from "./providers/OpenAIProvider";
import { AnthropicProvider } from "./providers/AnthropicProvider";

function required(
  value: string | undefined,
  variable: string
): string {
  if (!value?.trim()) {
    throw new Error(
      `${variable} is required for the selected primary provider.`
    );
  }

  return value.trim();
}

function createProvider(
  name: string,
  timeoutMs: number,
  isFallback: boolean
): AIProvider | null {
  switch (name) {
    case "ollama":
      return new OllamaProvider({
        baseUrl:
          process.env.OLLAMA_BASE_URL ||
          "http://127.0.0.1:11434",
        model:
          process.env.OLLAMA_MODEL ||
          "llama3.2:1b",
        timeoutMs
      });

    case "openai": {
      const apiKey = process.env.OPENAI_API_KEY?.trim();

      if (!apiKey && isFallback) {
        console.warn(
          "[AI] Skipping OpenAI fallback: OPENAI_API_KEY is missing."
        );
        return null;
      }

      return new OpenAIProvider({
        apiKey: required(apiKey, "OPENAI_API_KEY"),
        model:
          process.env.OPENAI_MODEL ||
          "gpt-4o-mini",
        baseUrl:
          process.env.OPENAI_BASE_URL ||
          "https://api.openai.com/v1",
        timeoutMs
      });
    }

    case "anthropic": {
      const apiKey = process.env.ANTHROPIC_API_KEY?.trim();

      if (!apiKey && isFallback) {
        console.warn(
          "[AI] Skipping Anthropic fallback: ANTHROPIC_API_KEY is missing."
        );
        return null;
      }

      return new AnthropicProvider({
        apiKey: required(apiKey, "ANTHROPIC_API_KEY"),
        model:
          process.env.ANTHROPIC_MODEL ||
          "claude-3-5-haiku-latest",
        baseUrl:
          process.env.ANTHROPIC_BASE_URL ||
          "https://api.anthropic.com/v1",
        timeoutMs
      });
    }

    default:
      throw new Error(
        `Unsupported AI provider "${name}". ` +
        "Supported providers: ollama, openai, anthropic."
      );
  }
}

export function createAIProvider(): AIProvider {
  const primary =
    (process.env.AI_PROVIDER || "ollama")
      .trim()
      .toLowerCase();

  const fallbackNames =
    (process.env.AI_FALLBACK_PROVIDERS || "")
      .split(",")
      .map(value => value.trim().toLowerCase())
      .filter(Boolean);

  const timeoutMs = Number(
    process.env.AI_TIMEOUT_MS || 30_000
  );

  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error(
      "AI_TIMEOUT_MS must be a positive number."
    );
  }

  const names = [
    primary,
    ...fallbackNames.filter(name => name !== primary)
  ];

  const providers: AIProvider[] = [];

  names.forEach((name, index) => {
    const provider = createProvider(
      name,
      timeoutMs,
      index > 0
    );

    if (provider) {
      providers.push(provider);
    }
  });

  return new AIProviderRouter(providers);
}
