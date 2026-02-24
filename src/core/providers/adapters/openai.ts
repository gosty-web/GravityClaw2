// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Architecture §2.3.3, Gravity_Claw_Zero_External_API_Policy §2.1
// Purpose: OpenAI provider adapter using raw fetch (no SDK — per Zero External API Policy)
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
  TokenUsage,
  ChatMessage,
  ToolDefinition,
} from '../types';

const log = createModuleLogger('openai-adapter');

const OPENAI_BASE_URL = 'https://api.openai.com/v1';

const OPENAI_MODELS: ModelInfo[] = [
  {
    id: 'gpt-4o',
    name: 'GPT-4o',
    contextWindow: 128_000,
    maxOutputTokens: 16_384,
    supportsTools: true,
    supportsStreaming: true,
    supportsVision: true,
  },
  {
    id: 'gpt-4o-mini',
    name: 'GPT-4o Mini',
    contextWindow: 128_000,
    maxOutputTokens: 16_384,
    supportsTools: true,
    supportsStreaming: true,
    supportsVision: true,
  },
  {
    id: 'gpt-4-turbo',
    name: 'GPT-4 Turbo',
    contextWindow: 128_000,
    maxOutputTokens: 4_096,
    supportsTools: true,
    supportsStreaming: true,
    supportsVision: true,
  },
];

/**
 * OpenAI Provider Adapter
 *
 * Per Zero External API Policy §2.1:
 * - Uses raw fetch, no OpenAI SDK dependency
 * - Only used for inference, not for data storage
 */
export class OpenAIAdapter implements ProviderAdapter {
  readonly id = 'openai';
  readonly name = 'OpenAI';
  private apiKey: string;
  private baseUrl: string;

  constructor(apiKey?: string, baseUrl?: string) {
    this.apiKey = apiKey || process.env.OPENAI_API_KEY || '';
    this.baseUrl = baseUrl || OPENAI_BASE_URL;
  }

  isAvailable(): boolean {
    return !!this.apiKey;
  }

  listModels(): ModelInfo[] {
    return OPENAI_MODELS;
  }

  async chat(request: ChatRequest): Promise<ChatResponse> {
    const body = this.buildRequestBody(request, false);

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text();
      log.error({ status: response.status, body: errText }, 'OpenAI API error');
      throw new Error(`OpenAI API error: ${response.status} — ${errText}`);
    }

    const data = await response.json();
    return this.parseResponse(data);
  }

  async *chatStream(
    request: ChatRequest
  ): AsyncGenerator<StreamChunk, ChatResponse, unknown> {
    const body = this.buildRequestBody(request, true);

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenAI API error: ${response.status} — ${errText}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';
    let fullContent = '';
    let responseId = '';
    let model = request.model;
    const allToolCalls: any[] = [];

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
            responseId = parsed.id || responseId;
            model = parsed.model || model;

            const delta = parsed.choices?.[0]?.delta;
            if (!delta) continue;

            const content = delta.content || '';
            fullContent += content;

            // Accumulate tool calls
            if (delta.tool_calls) {
              for (const tc of delta.tool_calls) {
                if (tc.index !== undefined) {
                  if (!allToolCalls[tc.index]) {
                    allToolCalls[tc.index] = {
                      id: tc.id || '',
                      type: 'function',
                      function: { name: '', arguments: '' },
                    };
                  }
                  if (tc.id) allToolCalls[tc.index].id = tc.id;
                  if (tc.function?.name)
                    allToolCalls[tc.index].function.name = tc.function.name;
                  if (tc.function?.arguments)
                    allToolCalls[tc.index].function.arguments +=
                      tc.function.arguments;
                }
              }
            }

            const chunk: StreamChunk = {
              id: responseId,
              delta: content,
              finishReason: parsed.choices?.[0]?.finish_reason || undefined,
            };

            yield chunk;
          } catch {
            // Skip malformed JSON chunks
          }
        }
      }
    } finally {
      reader.releaseLock();
    }

    // Return final response
    const finalResponse: ChatResponse = {
      id: responseId,
      model,
      content: fullContent,
      toolCalls: allToolCalls.length > 0 ? allToolCalls : undefined,
      tokenUsage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
      finishReason: allToolCalls.length > 0 ? 'tool_calls' : 'stop',
    };

    return finalResponse;
  }

  async embed(request: EmbeddingRequest): Promise<EmbeddingResponse> {
    const response = await fetch(`${this.baseUrl}/embeddings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: request.model || 'text-embedding-3-small',
        input: request.input,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`OpenAI Embedding error: ${response.status} — ${errText}`);
    }

    const data = await response.json();
    return {
      embeddings: data.data.map((d: any) => d.embedding),
      model: data.model,
      tokenUsage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: 0,
        totalTokens: data.usage?.total_tokens || 0,
      },
    };
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  private buildRequestBody(request: ChatRequest, stream: boolean) {
    const body: Record<string, unknown> = {
      model: request.model,
      messages: request.messages.map((m) => this.formatMessage(m)),
      stream,
    };

    if (request.temperature !== undefined) body.temperature = request.temperature;
    if (request.maxTokens) body.max_tokens = request.maxTokens;
    if (request.stop) body.stop = request.stop;
    if (request.tools && request.tools.length > 0) body.tools = request.tools;
    if (stream) body.stream_options = { include_usage: true };

    return body;
  }

  private formatMessage(msg: ChatMessage): Record<string, unknown> {
    const formatted: Record<string, unknown> = {
      role: msg.role,
      content: msg.content,
    };
    if (msg.name) formatted.name = msg.name;
    if (msg.toolCalls) formatted.tool_calls = msg.toolCalls;
    if (msg.toolCallId) formatted.tool_call_id = msg.toolCallId;
    return formatted;
  }

  private parseResponse(data: any): ChatResponse {
    const choice = data.choices?.[0];
    const message = choice?.message;

    return {
      id: data.id,
      model: data.model,
      content: message?.content || '',
      toolCalls: message?.tool_calls || undefined,
      tokenUsage: {
        promptTokens: data.usage?.prompt_tokens || 0,
        completionTokens: data.usage?.completion_tokens || 0,
        totalTokens: data.usage?.total_tokens || 0,
      },
      finishReason: choice?.finish_reason === 'tool_calls' ? 'tool_calls' : 'stop',
    };
  }
}
