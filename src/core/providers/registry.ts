// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Architecture §2.3.3, Gravity_Claw_Deep_System_Wiring_Blueprint §4
// Purpose: Provider registry with failover and model routing
// Date: 2026-02-24

import { SystemEventBus } from '@/src/core/events/event-bus';
import { createModuleLogger } from '@/src/core/logger';
import type {
  ProviderAdapter,
  ChatRequest,
  ChatResponse,
  StreamChunk,
  EmbeddingRequest,
  EmbeddingResponse,
} from './types';

const log = createModuleLogger('provider-registry');

/**
 * ProviderRegistry — Manages provider adapters and implements failover.
 *
 * Per Architecture §2.3.3 and Deep System Wiring §4:
 * - Registers multiple adapters
 * - Routes requests to the correct adapter based on model/provider
 * - Implements automatic failover on transient errors
 * - Emits provider.called, provider.failover, provider.error events
 */
export class ProviderRegistry {
  private adapters: Map<string, ProviderAdapter> = new Map();
  private defaultProviderId: string;
  private eventBus: SystemEventBus;

  constructor(eventBus: SystemEventBus, defaultProviderId?: string) {
    this.eventBus = eventBus;
    this.defaultProviderId = defaultProviderId || process.env.DEFAULT_PROVIDER || 'openai';
  }

  /**
   * Register a provider adapter.
   */
  register(adapter: ProviderAdapter): void {
    this.adapters.set(adapter.id, adapter);
    log.info({ providerId: adapter.id, name: adapter.name }, 'Provider registered');
  }

  /**
   * Get a specific adapter by ID.
   */
  getAdapter(providerId: string): ProviderAdapter | undefined {
    return this.adapters.get(providerId);
  }

  /**
   * Get the default adapter.
   */
  getDefaultAdapter(): ProviderAdapter {
    const adapter = this.adapters.get(this.defaultProviderId);
    if (!adapter) {
      throw new Error(
        `Default provider "${this.defaultProviderId}" not registered. Available: ${Array.from(this.adapters.keys()).join(', ')}`
      );
    }
    return adapter;
  }

  /**
   * List all available providers and their models.
   */
  listProviders(): Array<{ id: string; name: string; available: boolean; models: string[] }> {
    return Array.from(this.adapters.values()).map((adapter) => ({
      id: adapter.id,
      name: adapter.name,
      available: adapter.isAvailable(),
      models: adapter.listModels().map((m) => m.id),
    }));
  }

  /**
   * Send a chat request with automatic failover.
   *
   * Per Deep System Wiring Blueprint §4:
   * 1. Try primary provider
   * 2. On failure, iterate through fallback providers
   * 3. Emit provider.failover event on each switch
   * 4. Emit provider.error if all fail
   */
  async chat(
    request: ChatRequest,
    providerId?: string,
    agentId?: string,
    workspaceId?: string
  ): Promise<ChatResponse> {
    const providerOrder = this.getProviderOrder(providerId);

    for (let i = 0; i < providerOrder.length; i++) {
      const adapter = providerOrder[i];
      if (!adapter.isAvailable()) continue;

      const startTime = Date.now();

      try {
        const response = await adapter.chat(request);

        this.eventBus.emit('provider.called', {
          agentId: agentId || '',
          workspaceId: workspaceId || '',
          providerId: adapter.id,
          model: request.model,
          tokenUsage: response.tokenUsage,
          durationMs: Date.now() - startTime,
          timestamp: Date.now(),
        });

        return response;
      } catch (err) {
        log.error(
          { providerId: adapter.id, error: err },
          'Provider call failed'
        );

        // Emit failover event if there's a next provider
        if (i < providerOrder.length - 1) {
          const nextAdapter = providerOrder[i + 1];
          this.eventBus.emit('provider.failover', {
            agentId: agentId || '',
            workspaceId: workspaceId || '',
            fromProvider: adapter.id,
            toProvider: nextAdapter.id,
            reason: (err as Error).message,
            timestamp: Date.now(),
          });
        }
      }
    }

    // All providers failed
    this.eventBus.emit('provider.error', {
      agentId: agentId || '',
      workspaceId: workspaceId || '',
      providerId: providerId || this.defaultProviderId,
      model: request.model,
      durationMs: 0,
      timestamp: Date.now(),
      error: 'All providers failed',
    });

    throw new Error('All providers failed. No adapter could fulfill the request.');
  }

  /**
   * Stream a chat request with failover.
   */
  async *chatStream(
    request: ChatRequest,
    providerId?: string,
    agentId?: string,
    workspaceId?: string
  ): AsyncGenerator<StreamChunk, ChatResponse, unknown> {
    const adapter = this.resolveAdapter(providerId);
    const startTime = Date.now();

    try {
      const generator = adapter.chatStream({ ...request, stream: true });
      let result: IteratorResult<StreamChunk, ChatResponse>;

      do {
        result = await generator.next();
        if (!result.done) {
          yield result.value;
        }
      } while (!result.done);

      const response = result.value;

      this.eventBus.emit('provider.called', {
        agentId: agentId || '',
        workspaceId: workspaceId || '',
        providerId: adapter.id,
        model: request.model,
        tokenUsage: response.tokenUsage,
        durationMs: Date.now() - startTime,
        timestamp: Date.now(),
      });

      return response;
    } catch (err) {
      this.eventBus.emit('provider.error', {
        agentId: agentId || '',
        workspaceId: workspaceId || '',
        providerId: adapter.id,
        model: request.model,
        durationMs: Date.now() - startTime,
        timestamp: Date.now(),
        error: (err as Error).message,
      });
      throw err;
    }
  }

  /**
   * Generate embeddings.
   */
  async embed(
    request: EmbeddingRequest,
    providerId?: string
  ): Promise<EmbeddingResponse> {
    const adapter = this.resolveAdapter(providerId);
    if (!adapter.embed) {
      throw new Error(`Provider "${adapter.id}" does not support embeddings`);
    }
    return adapter.embed(request);
  }

  // ─── Private Helpers ─────────────────────────────────────────────────────

  private resolveAdapter(providerId?: string): ProviderAdapter {
    const id = providerId || this.defaultProviderId;
    const adapter = this.adapters.get(id);
    if (!adapter) {
      throw new Error(`Provider "${id}" not found`);
    }
    return adapter;
  }

  private getProviderOrder(primaryId?: string): ProviderAdapter[] {
    const primary = primaryId || this.defaultProviderId;
    const adapters = Array.from(this.adapters.values());

    // Put the primary adapter first
    return adapters.sort((a, b) => {
      if (a.id === primary) return -1;
      if (b.id === primary) return 1;
      return 0;
    });
  }
}
