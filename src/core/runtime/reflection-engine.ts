// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Architecture §2.3.1 Stage 4, Gravity_Claw_System_Sequence_Master_Diagram §2
// Purpose: Reflection engine for failure recovery and quality assessment
// Date: 2026-02-24

import { createModuleLogger } from '@/src/core/logger';
import type { ChatResponse } from '@/src/core/providers/types';

const log = createModuleLogger('reflection-engine');

export interface ReflectionResult {
  shouldRetry: boolean;
  reason: string;
  adjustedContext?: string;
  confidence: number; // 0-1
}

/**
 * ReflectionEngine — Analyzes agent output quality and decides on retries.
 *
 * Per Architecture §2.3.1 Stage 4 (Reflection):
 * - On tool failure: analyze error, decide retry with adjusted context
 * - On low-confidence output: flag for review
 * - Capped by maxIterations to prevent infinite loops
 *
 * Per System Sequence Master Diagram §2:
 * State transitions include THINKING → ERROR with recovery path.
 */
export class ReflectionEngine {
  private maxRetries: number;

  constructor(maxRetries: number = 3) {
    this.maxRetries = maxRetries;
  }

  /**
   * Evaluate a provider response for quality and completeness.
   */
  evaluate(
    response: ChatResponse,
    iterationCount: number,
    previousErrors: string[]
  ): ReflectionResult {
    // If we've exceeded max retries, stop
    if (iterationCount >= this.maxRetries) {
      log.info(
        { iterationCount, maxRetries: this.maxRetries },
        'Max reflection retries reached'
      );
      return {
        shouldRetry: false,
        reason: 'Max retries exceeded',
        confidence: 0.3,
      };
    }

    // Check for empty responses
    if (!response.content && !response.toolCalls) {
      log.warn('Empty response from provider');
      return {
        shouldRetry: true,
        reason: 'Empty response — retrying with emphasis on producing output',
        adjustedContext:
          'Your previous response was empty. Please provide a substantive response.',
        confidence: 0.1,
      };
    }

    // Check for truncated responses
    if (response.finishReason === 'length') {
      log.warn('Response truncated due to length');
      return {
        shouldRetry: true,
        reason: 'Response truncated — retrying with continuation prompt',
        adjustedContext:
          'Your previous response was cut off. Please continue from where you left off, or summarize more concisely.',
        confidence: 0.5,
      };
    }

    // Check for error patterns in content
    const errorPatterns = [
      /i cannot|i'm unable|i don't have access/i,
      /as an ai/i,
      /error occurred/i,
    ];

    for (const pattern of errorPatterns) {
      if (pattern.test(response.content)) {
        log.debug('Potential error pattern detected in response');
        return {
          shouldRetry: false,
          reason: 'Potential limitation detected but response is valid',
          confidence: 0.6,
        };
      }
    }

    // If tool calls are present, response is part of agentic loop — don't reflect
    if (response.toolCalls && response.toolCalls.length > 0) {
      return {
        shouldRetry: false,
        reason: 'Tool calls present — continuing agentic loop',
        confidence: 0.9,
      };
    }

    // Good response
    return {
      shouldRetry: false,
      reason: 'Response quality acceptable',
      confidence: 0.85,
    };
  }

  /**
   * Evaluate a tool execution failure.
   */
  evaluateToolFailure(
    toolName: string,
    error: string,
    iterationCount: number
  ): ReflectionResult {
    if (iterationCount >= this.maxRetries) {
      return {
        shouldRetry: false,
        reason: `Tool "${toolName}" failed after ${iterationCount} attempts`,
        confidence: 0.2,
      };
    }

    // Categorize the error
    const isTransient =
      /timeout|network|rate.?limit|ECONNRESET|ENOTFOUND/i.test(error);

    if (isTransient) {
      return {
        shouldRetry: true,
        reason: `Transient error in tool "${toolName}" — retrying`,
        adjustedContext: `The tool "${toolName}" failed with a transient error: ${error}. Please try again.`,
        confidence: 0.4,
      };
    }

    return {
      shouldRetry: true,
      reason: `Tool "${toolName}" failed — asking agent to try alternative approach`,
      adjustedContext: `The tool "${toolName}" failed with error: ${error}. Please try an alternative approach or explain the limitation.`,
      confidence: 0.3,
    };
  }
}
