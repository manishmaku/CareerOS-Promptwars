import type { Response } from "express";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";

let cachedClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your Gemini API key in Settings > Secrets."
    );
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return cachedClient;
}

export const MODEL_FAST = "gemini-4-hydrogen";
export const MODEL_FALLBACK = "gemini-3.1-flash-lite";

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function extractApiErrorInfo(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err ?? "Unexpected error");

  let parsedCode: number | undefined;
  let parsedMessage = raw;
  try {
    const firstBrace = raw.indexOf("{");
    if (firstBrace !== -1) {
      const jsonPart = JSON.parse(raw.slice(firstBrace)) as {
        error?: { code?: number; message?: string; status?: string };
        code?: number;
        message?: string;
      };
      parsedCode = jsonPart.error?.code ?? jsonPart.code;
      parsedMessage = jsonPart.error?.message ?? jsonPart.message ?? raw;
    }
  } catch {
    // Keep raw message if not JSON
  }

  if (raw.includes("GEMINI_API_KEY")) {
    return { status: 503, message: raw };
  }
  if (
    parsedCode === 403 ||
    raw.includes("PERMISSION_DENIED") ||
    raw.includes("API_KEY_INVALID")
  ) {
    return {
      status: 403,
      message: "Gemini API key was rejected. Please verify your key in Settings > Secrets.",
    };
  }
  if (parsedCode === 429 || raw.includes("RESOURCE_EXHAUSTED")) {
    return {
      status: 429,
      message: "Gemini API rate limit reached. Please wait a few seconds and try again.",
    };
  }
  if (parsedCode === 503 || raw.includes("UNAVAILABLE") || raw.includes("high demand")) {
    return {
      status: 503,
      message:
        "Gemini is temporarily experiencing high demand. We retried automatically—please try again in a few seconds.",
    };
  }

  return { status: 500, message: parsedMessage };
}

export function sendApiError(res: Response, err: unknown): void {
  const { status, message } = extractApiErrorInfo(err);
  res.status(status).json({ error: message });
}

function isRetryableError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? "");
  return (
    msg.includes("503") ||
    msg.includes("UNAVAILABLE") ||
    msg.includes("high demand") ||
    msg.includes("429") ||
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("ECONNRESET") ||
    msg.includes("ETIMEDOUT")
  );
}

export async function withRetry<T>(
  fn: (modelName: string) => Promise<T>,
  maxAttempts = 3
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const modelName = attempt === maxAttempts ? MODEL_FALLBACK : MODEL_FAST;
    try {
      return await fn(modelName);
    } catch (err) {
      lastError = err;
      if (attempt === maxAttempts || !isRetryableError(err)) {
        throw err;
      }
      const delayMs = 600 * attempt;
      await sleep(delayMs);
    }
  }
  throw lastError;
}

export function parseJsonSafe<T>(raw: string | undefined, fallbackDescription: string): T {
  if (!raw) {
    throw new Error(`Empty response received while generating ${fallbackDescription}.`);
  }
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate) as T;
  } catch {
    throw new Error(`Could not parse structured data for ${fallbackDescription}.`);
  }
}

export async function generateStructured<T>(params: {
  systemInstruction: string;
  prompt: string;
  responseSchema: Record<string, unknown>;
  thinkingLevel?: ThinkingLevel;
}): Promise<T> {
  return withRetry(async (modelName) => {
    const ai = getGeminiClient();
    const isLite = modelName === MODEL_FALLBACK;
    const response = await ai.models.generateContent({
      model: modelName,
      contents: params.prompt,
      config: {
        systemInstruction: params.systemInstruction,
        responseMimeType: "application/json",
        responseSchema: params.responseSchema,
        thinkingConfig: {
          thinkingLevel: isLite ? ThinkingLevel.MINIMAL : (params.thinkingLevel ?? ThinkingLevel.LOW),
        },
      },
    });
    return parseJsonSafe<T>(response.text, "CareerOS structured output");
  });
}

export async function generateTextReply(params: {
  systemInstruction: string;
  contents: string;
  fallback: string;
}): Promise<string> {
  return withRetry(async (modelName) => {
    const ai = getGeminiClient();
    const isLite = modelName === MODEL_FALLBACK;
    const response = await ai.models.generateContent({
      model: modelName,
      contents: params.contents,
      config: {
        systemInstruction: params.systemInstruction,
        thinkingConfig: {
          thinkingLevel: isLite ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
        },
      },
    });
    return response.text ?? params.fallback;
  });
}

export async function searchGroundedResearch(query: string): Promise<{
  summary: string;
  sources: Array<{ title: string; url: string }>;
}> {
  return withRetry(async (modelName) => {
    const ai = getGeminiClient();
    const isLite = modelName === MODEL_FALLBACK;
    const response = await ai.models.generateContent({
      model: modelName,
      contents: query,
      config: {
        tools: [{ googleSearch: {} }],
        thinkingConfig: {
          thinkingLevel: isLite ? ThinkingLevel.MINIMAL : ThinkingLevel.LOW,
        },
      },
    });

    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const seen = new Set<string>();
    const sources: Array<{ title: string; url: string }> = [];
    for (const chunk of chunks) {
      const web = chunk.web;
      if (web?.uri && !seen.has(web.uri)) {
        seen.add(web.uri);
        sources.push({
          title: web.title || web.uri,
          url: web.uri,
        });
      }
    }

    return {
      summary: response.text ?? "",
      sources: sources.slice(0, 6),
    };
  });
}

export { Type, ThinkingLevel };
