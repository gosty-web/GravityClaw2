// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Architecture §2.3.1, Gravity_Claw_Deep_System_Wiring_Blueprint §2-3
// Purpose: Context assembler — builds the multi-layer prompt context for agent execution
// Date: 2026-02-24

import fs from 'fs';
import path from 'path';
import { createModuleLogger } from '@/src/core/logger';
import type { ChatMessage } from '@/src/core/providers/types';

const log = createModuleLogger('context-assembler');

export interface ContextConfig {
  soulPath?: string;
  agentRole?: string;
  agentSoul?: string;            // Custom SOUL override
  workspaceContext?: string;
  shortTermMemory?: ChatMessage[];
  longTermMemory?: string[];
  skillInstructions?: string[];
  currentTask?: string;
  maxContextTokens?: number;
}

/**
 * ContextAssembler — Builds the 10-layer context stack.
 *
 * Per Architecture §2.3.1 and Deep System Wiring §2:
 * Layer 1: System Base
 * Layer 2: SOUL.md
 * Layer 3: Workspace Context
 * Layer 4: Agent Role
 * Layer 5: Short-term Memory (recent conversation)
 * Layer 6: Long-term Memory (RAG results)
 * Layer 7: Skill Instructions
 * Layer 8: Current Task
 */
export class ContextAssembler {
  private defaultSoulPath: string;
  private cachedSoul: string | null = null;

  constructor(soulPath?: string) {
    this.defaultSoulPath = soulPath || path.join(process.cwd(), 'SOUL.md');
  }

  /**
   * Assemble the full message context for an agent execution.
   */
  assemble(config: ContextConfig): ChatMessage[] {
    const messages: ChatMessage[] = [];

    // ── Layer 1: System Base ─────────────────────────────────────────────────
    const systemParts: string[] = [
      'You are a Gravity Claw AI agent. Respond helpfully and precisely.',
      `Current time: ${new Date().toISOString()}.`,
    ];

    // ── Layer 2: SOUL.md ─────────────────────────────────────────────────────
    const soul = config.agentSoul || this.loadSoul(config.soulPath);
    if (soul) {
      systemParts.push(`\n## Agent Persona\n${soul}`);
    }

    // ── Layer 3: Workspace Context ──────────────────────────────────────────
    if (config.workspaceContext) {
      systemParts.push(`\n## Workspace Context\n${config.workspaceContext}`);
    }

    // ── Layer 4: Agent Role ──────────────────────────────────────────────────
    if (config.agentRole) {
      systemParts.push(`\n## Your Role\n${config.agentRole}`);
    }

    // ── Layer 7: Skill Instructions ──────────────────────────────────────────
    if (config.skillInstructions && config.skillInstructions.length > 0) {
      systemParts.push(
        `\n## Available Skills\n${config.skillInstructions.join('\n\n')}`
      );
    }

    // ── Layer 8: Current Task ────────────────────────────────────────────────
    if (config.currentTask) {
      systemParts.push(`\n## Current Task\n${config.currentTask}`);
    }

    // Combine system message
    messages.push({
      role: 'system',
      content: systemParts.join('\n'),
    });

    // ── Layer 6: Long-term Memory (RAG context) ─────────────────────────────
    if (config.longTermMemory && config.longTermMemory.length > 0) {
      messages.push({
        role: 'system',
        content: `## Relevant Past Context\n${config.longTermMemory.join('\n---\n')}`,
      });
    }

    // ── Layer 5: Short-term Memory (conversation history) ───────────────────
    if (config.shortTermMemory) {
      messages.push(...config.shortTermMemory);
    }

    log.debug(
      {
        layers: {
          soul: !!soul,
          workspace: !!config.workspaceContext,
          role: !!config.agentRole,
          shortTerm: config.shortTermMemory?.length || 0,
          longTerm: config.longTermMemory?.length || 0,
          skills: config.skillInstructions?.length || 0,
          task: !!config.currentTask,
        },
        totalMessages: messages.length,
      },
      'Context assembled'
    );

    return messages;
  }

  /**
   * Load SOUL.md from disk (cached after first read).
   */
  private loadSoul(soulPath?: string): string {
    if (this.cachedSoul !== null) return this.cachedSoul;

    const filePath = soulPath || this.defaultSoulPath;
    try {
      if (fs.existsSync(filePath)) {
        this.cachedSoul = fs.readFileSync(filePath, 'utf-8');
        log.info({ path: filePath }, 'SOUL.md loaded');
        return this.cachedSoul;
      }
    } catch (err) {
      log.warn({ error: err }, 'Failed to load SOUL.md');
    }

    this.cachedSoul = '';
    return '';
  }
}
