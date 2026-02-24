// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Architecture §2.5
// Purpose: Tool type definitions
// Date: 2026-02-24

import { z } from 'zod';

export type ToolRiskLevel = 'low' | 'medium' | 'high' | 'dangerous';

export interface ToolContext {
  agentId: string;
  workspaceId: string;
  conversationId: string;
}

export interface ToolResult {
  success: boolean;
  output: unknown;
  error?: string;
  durationMs: number;
}

export interface ToolDefinitionMeta {
  name: string;
  description: string;
  riskLevel: ToolRiskLevel;
  requiresConfirmation: boolean;
  inputSchema: z.ZodType<any>;
  execute: (input: any, context: ToolContext) => Promise<ToolResult>;
}
