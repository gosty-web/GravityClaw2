// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Architecture §2.3.3, Gravity_Claw_Zero_External_API_Policy §2.1
// Purpose: Google Gemini provider adapter using raw fetch
// Date: 2026-02-24

import { createModuleLogger } from '@/src/core/logger';
import type {
  ProviderAdapter,
  ChatRequest,
  ChatResponse,
  StreamChunk,
  ModelInfo,
  EmbeddingRequest,
  EmbeddingResponse,
  ChatMessage,
} from '../types';

const log = createModuleLogger('gemini-adapter');

const GEMINI_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta';

const GEMINI_MODELS: ModelInfo[] = [
  {
    id: 'gemini-2.0-flash',
    name: 'Gemini 2.0 Flash',
    contextWindow: 1_048_576,
    maxOutputTokens: 8_192,
    supportsTools: true,
    supportsStreaming: true,
    supportsVision: true,
  },
  {
    id: 'gemini-2.0-pro',
    name: 'Gemini 2.0 Pro',
    contextWindow: 2_097_152,
    maxOutputTokens: 8_192,
    supportsTools: true,
    supportsStreaming: true,
    supportsVision: true,
  },
  {
    id: 'gemini-1.5-flash',
    name: 'Gemini 1.5 Flash',
    contextWindow: 1_048_576,
    maxOutputTokens: 8_192,
    supportsTools: true,
    supportsStreaming: true,
    supportsVision: true,
  },
];

/**
 * Google Gemini Provider Adapter
 *
 * Per Zero External API Policy §2.1:
 * - Uses raw fetch, no Google SDK dependency
 * - Converts OpenAI-style messages to Gemini format
 */
export class GeminiAdapter implements ProviderAdapter {
  readonly id = 'gemini';
  readonly name = 'Google Gemini';
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey?: string, baseUrl?: string) {
    this.apiKey = apiKey || process.env.GOOGLE_GEMINI_KEY || '';
    this.baseUrl = baseUrl || GEMINI_BASE_URL;
  }

  isAvailable(): boolean {
    return !!this.apiKey;
  }

  listModels(): ModelInfo[] {
    return GEMINI_MODELS;
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    const modelId = request.model || 'gemini-2.0-flash';
    const { systemInstruction, contents } = this.convertMessages(request.messages);

    const body: Record<string, unknown> = {
      contents,
      generationConfig: {
        temperature: request.temperature ?? 0.7,
        maxOutputTokens: request.maxTokens || 8192,
        stopSequences: request.stop || [],
      },
    };

    if (systemInstruction) {
      body.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    if (request.tools && request.tools.length > 0) {
      body.tools = [
        {
          functionDeclarations: request.tools.map((t) => ({
            name: t.function.name,
            description: t.function.description,
            parameters: t.function.parameters,
          })),
        },
      ];
    }

    const url = `${this.baseUrl}/models/${modelId}:generateContent?key=${this.apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text();
      log.error({ status: response.status, body: errText }, 'Gemini API error');
      throw new Error(`Gemini API error: ${response.status} — ${errText}`);
    }

    const data = await response.json();
    return this.parseResponse(data, modelId);
  }

  async *chatStream(
    request: ChatRequest
  ): AsyncGenerator<StreamChunk, ChatResponse, unknown> {
    const modelId = request.model || 'gemini-2.0-flash';
    const { systemInstruction, contents } = this.convertMessages(request.messages);

    const body: Record<string, unknown> = {
      contents,
      generationConfig: {
        temperature: request.temperature ?? 0.7,
        maxOutputTokens: request.maxTokens || 8192,
      },
    };

    if (systemInstruction) {
      body.systemInstruction = { parts: [{ text: systemInstruction }] };
    }

    const url = `${this.baseUrl}/models/${modelId}:streamGenerateContent?key=${this.apiKey}&alt=sse`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini API error: ${response.status} — ${errText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';
    let fullContent = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith('data: ')) continue;

          const data = trimmed.slice(6);
          if (data === '[DONE]') continue;

          try {
            const parsed = JSON.parse(data);
            const text =
              parsed.candidates?.[0]?.content?.parts?.[0]?.text || '';
            fullContent += text;

            yield {
              id: `gemini-${Date.now()}`,
              delta: text,
              finishReason: parsed.candidates?.[0]?.finishReason || undefined,
            };
          } catch {
            // Skip malformed chunks
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    return {
      id: `gemini-${Date.now()}`,
      model: modelId,
      content: fullContent,
      tokenUsage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      finishReason: 'stop',
    };
  }

  async embed(request: EmbeddingRequest): Promise<EmbeddingResponse> {
    const modelId = request.model || 'text-embedding-004';
    const inputs = Array.isArray(request.input)
      ? request.input
      : [request.input];

    const url = `${this.baseUrl}/models/${modelId}:batchEmbedContents?key=${this.apiKey}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: inputs.map((text) => ({
          model: `models/${modelId}`,
          content: { parts: [{ text }] },
        })),
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Gemini Embedding error: ${response.status} — ${errText}`);
    }

    const data = await response.json();
    return {
      embeddings: data.embeddings.map((e: any) => e.values),
      model: modelId,
      tokenUsage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    };
  }

  // ─── Message Conversion ────────────────────────────────────────────────────

  private convertMessages(messages: ChatMessage[]): {
    systemInstruction: string | null;
    contents: Array<{ role: string; parts: Array<{ text: string }> }>;
  } {
    let systemInstruction: string | null = null;
    const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];

    for (const msg of messages) {
      if (msg.role === 'system') {
        // Gemini uses systemInstruction instead of system messages
        systemInstruction = systemInstruction
          ? `${systemInstruction}\n${msg.content}`
          : msg.content;
        continue;
      }

      contents.push({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }],
      });
    }

    return { systemInstruction, contents };
  }

  private parseResponse(data: any, model: string): ChatResponse {
    const candidate = data.candidates?.[0];
    const content = candidate?.content?.parts?.[0]?.text || '';

    // Check for function calls
    const functionCall = candidate?.content?.parts?.find(
      (p: any) => p.functionCall
    );
    const toolCalls = functionCall
      ? [
          {
            id: `call_${Date.now()}`,
            type: 'function' as const,
            function: {
              name: functionCall.functionCall.name,
              arguments: JSON.stringify(functionCall.functionCall.args),
            },
          },
        ]
      : undefined;

    return {
      id: `gemini-${Date.now()}`,
      model,
      content,
      toolCalls,
      tokenUsage: {
        promptTokens: data.usageMetadata?.promptTokenCount || 0,
        completionTokens: data.usageMetadata?.candidatesTokenCount || 0,
        totalTokens: data.usageMetadata?.totalTokenCount || 0,
      },
      finishReason: toolCalls ? 'tool_calls' : 'stop',
    };
  }
}
