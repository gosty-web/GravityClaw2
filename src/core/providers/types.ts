// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Architecture §2.3.3, Gravity_Claw_Feature_Implementation_Manual §11
// Purpose: Provider adapter interfaces and shared types
// Date: 2026-02-24

import { z } from 'zod';

// ─── Token Usage ─────────────────────────────────────────────────────────────

export interface TokenUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

// ─── Chat Types ──────────────────────────────────────────────────────────────

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
  name?: string;
  toolCalls?: ToolCallRequest[];
  toolCallId?: string;
}

export interface ToolCallRequest {
  id: string;
  type: 'function';
  function: {
    name: string;
    arguments: string; // JSON string
  };
}

export interface ToolDefinition {
  type: 'function';
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>; // JSON Schema
  };
}

export interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  tools?: ToolDefinition[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
  stop?: string[];
}

export interface ChatResponse {
  id: string;
  model: string;
  content: string;
  toolCalls?: ToolCallRequest[];
  tokenUsage: TokenUsage;
  finishReason: 'stop' | 'tool_calls' | 'length' | 'error';
}

export interface StreamChunk {
  id: string;
  delta: string;
  toolCalls?: Partial<ToolCallRequest>[];
  finishReason?: string;
}

// ─── Embedding Types ─────────────────────────────────────────────────────────

export interface EmbeddingRequest {
  model: string;
  input: string | string[];
}

export interface EmbeddingResponse {
  embeddings: number[][];
  model: string;
  tokenUsage: TokenUsage;
}

// ─── Model Info ──────────────────────────────────────────────────────────────

export interface ModelInfo {
  id: string;
  name: string;
  contextWindow: number;
  maxOutputTokens: number;
  supportsTools: boolean;
  supportsStreaming: boolean;
  supportsVision: boolean;
  costPer1kInput?: number;
  costPer1kOutput?: number;
}

// ─── Provider Adapter Interface ──────────────────────────────────────────────

/**
 * ProviderAdapter — Abstraction layer for AI model providers.
 *
 * Per Architecture §2.3.3:
 * Each adapter normalizes provider-specific APIs into a common interface.
 * All adapters must support: chat completion, streaming, and model listing.
 * Embedding support is optional.
 */
export interface ProviderAdapter {
  /** Unique provider identifier */
  readonly id: string;

  /** Human-readable name */
  readonly name: string;

  /** Check if the adapter is configured and ready */
  isAvailable(): boolean;

  /** List available models */
  listModels(): ModelInfo[];

  /** Send a chat completion request (non-streaming) */
  chat(request: ChatRequest): Promise<ChatResponse>;

  /** Send a streaming chat completion request */
  chatStream(
    request: ChatRequest
  ): AsyncGenerator<StreamChunk, ChatResponse, unknown>;

  /** Generate embeddings (optional — not all providers support this) */
  embed?(request: EmbeddingRequest): Promise<EmbeddingResponse>;
}

// ─── Provider Config Schema ──────────────────────────────────────────────────

export const ProviderConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  adapterType: z.enum(['openai', 'gemini', 'anthropic', 'xai']),
  apiKey: z.string().optional(),
  baseUrl: z.string().optional(),
  defaultModel: z.string().optional(),
  isActive: z.boolean().default(true),
});

export type ProviderConfig = z.infer<typeof ProviderConfigSchema>;
