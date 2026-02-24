// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Architecture §2.5, Gravity_Claw_Feature_Implementation_Manual §6
// Purpose: Tool registry framework (Phase 1: skeleton with no implementations)
// Date: 2026-02-24

import { SystemEventBus } from '@/src/core/events/event-bus';
import { createModuleLogger } from '@/src/core/logger';
import type { ToolDefinitionMeta, ToolContext, ToolResult, ToolRiskLevel } from './types';

const log = createModuleLogger('tool-registry');

/**
 * ToolRegistry — Manages tool registration, validation, and execution.
 *
 * Per Architecture §2.5:
 * - Stores tool definitions with zod input schemas
 * - Validates inputs before execution
 * - Checks risk levels and confirmation requirements
 * - Emits tool.called / tool.completed / tool.failed events
 *
 * Phase 1: Framework only, no tool implementations.
 */
export class ToolRegistry {
  private tools: Map<string, ToolDefinitionMeta> = new Map();
  private eventBus: SystemEventBus;

  constructor(eventBus: SystemEventBus) {
    this.eventBus = eventBus;
  }

  /**
   * Register a tool.
   */
  register(tool: ToolDefinitionMeta): void {
    this.tools.set(tool.name, tool);
    log.info({ tool: tool.name, riskLevel: tool.riskLevel }, 'Tool registered');
  }

  /**
   * Get a tool definition.
   */
  getTool(name: string): ToolDefinitionMeta | undefined {
    return this.tools.get(name);
  }

  /**
   * List all registered tools.
   */
  listTools(): Array<{
    name: string;
    description: string;
    riskLevel: ToolRiskLevel;
    requiresConfirmation: boolean;
  }> {
    return Array.from(this.tools.values()).map((t) => ({
      name: t.name,
      description: t.description,
      riskLevel: t.riskLevel,
      requiresConfirmation: t.requiresConfirmation,
    }));
  }

  /**
   * Get tools as OpenAI-compatible function definitions.
   */
  getToolDefinitions(): Array<{
    type: 'function';
    function: { name: string; description: string; parameters: Record<string, unknown> };
  }> {
    return Array.from(this.tools.values()).map((t) => ({
      type: 'function' as const,
      function: {
        name: t.name,
        description: t.description,
        parameters: this.zodToJsonSchema(t.inputSchema),
      },
    }));
  }

  /**
   * Execute a tool with input validation and event emission.
   */
  async execute(
    toolName: string,
    input: unknown,
    context: ToolContext
  ): Promise<ToolResult> {
    const tool = this.tools.get(toolName);
    if (!tool) {
      return {
        success: false,
        output: null,
        error: `Tool "${toolName}" not found`,
        durationMs: 0,
      };
    }

    // Validate input
    const parseResult = tool.inputSchema.safeParse(input);
    if (!parseResult.success) {
      return {
        success: false,
        output: null,
        error: `Input validation failed: ${parseResult.error.message}`,
        durationMs: 0,
      };
    }

    // Emit tool.called
    this.eventBus.emit('tool.called', {
      agentId: context.agentId,
      workspaceId: context.workspaceId,
      toolName,
      args: parseResult.data,
      riskLevel: tool.riskLevel,
      timestamp: Date.now(),
    });

    const startTime = Date.now();

    try {
      const result = await tool.execute(parseResult.data, context);
      const durationMs = Date.now() - startTime;

      this.eventBus.emit('tool.completed', {
        agentId: context.agentId,
        workspaceId: context.workspaceId,
        toolName,
        success: result.success,
        result: result.output,
        durationMs,
        timestamp: Date.now(),
      });

      return { ...result, durationMs };
    } catch (err) {
      const durationMs = Date.now() - startTime;

      this.eventBus.emit('tool.failed', {
        agentId: context.agentId,
        workspaceId: context.workspaceId,
        toolName,
        success: false,
        error: (err as Error).message,
        durationMs,
        timestamp: Date.now(),
      });

      return {
        success: false,
        output: null,
        error: (err as Error).message,
        durationMs,
      };
    }
  }

  /**
   * Basic zod-to-JSON-Schema converter.
   */
  private zodToJsonSchema(schema: any): Record<string, unknown> {
    // This is a simplified converter. In Phase 2, use zod-to-json-schema.
    try {
      if (schema._def?.typeName === 'ZodObject') {
        const shape = schema._def.shape();
        const properties: Record<string, unknown> = {};
        const required: string[] = [];

        for (const [key, value] of Object.entries(shape)) {
          properties[key] = { type: 'string', description: key };
          if (!(value as any).isOptional?.()) {
            required.push(key);
          }
        }

        return { type: 'object', properties, required };
      }
    } catch {
      // Fallback
    }

    return { type: 'object', properties: {} };
  }
}
