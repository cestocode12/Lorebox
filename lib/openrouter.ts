import { GoogleGenAI } from '@google/genai';

export const OPENROUTER_MAIN_MODEL = 'z-ai/glm-5.3:free';
export const OPENROUTER_FALLBACK_MODEL = 'google/gemma-4-26b-a4b-it:free';
const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';

export interface StructuredAIOptions {
  systemInstruction: string;
  userPrompt: string;
  preferredOrder?: string[];
  temperature?: number;
  maxTokens?: number;
}

export interface StructuredAIResult<T> {
  data: T;
  modelUsed: string;
  rawText: string;
}

function getOpenRouterApiKey(): string | undefined {
  const key =
    process.env.openrouter_api ||
    process.env.OPENROUTER_API ||
    process.env.OPENROUTER_API_KEY;
  if (!key || key === 'MY_OPENROUTER_API_KEY') return undefined;
  return key.trim();
}

function getGeminiApiKey(): string | undefined {
  const key = process.env.GEMINI_API_KEY;
  if (!key || key === 'MY_GEMINI_API_KEY') return undefined;
  return key.trim();
}

export function extractJsonObject<T>(text: string): T | null {
  const cleaned = text.trim();
  if (!cleaned) return null;

  try {
    return JSON.parse(cleaned) as T;
  } catch {
    // Strip markdown fences if present
  }

  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    try {
      return JSON.parse(fenceMatch[1].trim()) as T;
    } catch {
      // continue
    }
  }

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    try {
      return JSON.parse(cleaned.slice(firstBrace, lastBrace + 1)) as T;
    } catch {
      return null;
    }
  }

  return null;
}

async function callOpenRouter(
  apiKey: string,
  model: string,
  systemInstruction: string,
  userPrompt: string,
  temperature: number,
  maxTokens: number
): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 22000);

    const res = await fetch(OPENROUTER_ENDPOINT, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
        'X-Title': 'LoreBox Canon Anime RPG',
      },
      body: JSON.stringify({
        model,
        temperature,
        max_tokens: maxTokens,
        messages: [
          { role: 'system', content: systemInstruction },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    clearTimeout(timeout);
    if (!res.ok) return null;

    const json = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };
    return json.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

async function callGeminiFallback(
  apiKey: string,
  systemInstruction: string,
  userPrompt: string
): Promise<string | null> {
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });
    return response.text?.trim() || null;
  } catch {
    return null;
  }
}

export async function generateStructuredAI<T>(
  options: StructuredAIOptions
): Promise<StructuredAIResult<T> | null> {
  const {
    systemInstruction,
    userPrompt,
    preferredOrder = [OPENROUTER_MAIN_MODEL, OPENROUTER_FALLBACK_MODEL],
    temperature = 0.78,
    maxTokens = 1400,
  } = options;

  const openRouterKey = getOpenRouterApiKey();
  const orderedModels = Array.from(
    new Set([
      ...preferredOrder.filter((m) => m.includes('/')),
      OPENROUTER_MAIN_MODEL,
      OPENROUTER_FALLBACK_MODEL,
    ])
  );

  if (openRouterKey) {
    for (const model of orderedModels) {
      const rawText = await callOpenRouter(
        openRouterKey,
        model,
        systemInstruction,
        userPrompt,
        temperature,
        maxTokens
      );
      if (rawText) {
        const parsed = extractJsonObject<T>(rawText);
        if (parsed) {
          return { data: parsed, modelUsed: model, rawText };
        }
      }
    }
  }

  const geminiKey = getGeminiApiKey();
  if (geminiKey) {
    const rawText = await callGeminiFallback(geminiKey, systemInstruction, userPrompt);
    if (rawText) {
      const parsed = extractJsonObject<T>(rawText);
      if (parsed) {
        return { data: parsed, modelUsed: 'gemini-2.5-flash-fallback', rawText };
      }
    }
  }

  return null;
}
