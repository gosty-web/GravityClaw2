// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §11, Gravity_Claw_Dependencies_Stack_Declaration §8
// Purpose: Structured JSON logger using pino
// Date: 2026-02-24

import pino from 'pino';

const isDev = process.env.NODE_ENV !== 'production';

export const logger = pino({
  level: isDev ? 'debug' : 'info',
  transport: isDev
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : undefined,
  base: {
    service: 'gravity-claw',
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

/**
 * Create a child logger scoped to a specific module.
 * Per Backend Architecture §11: logs include timestamp, module, eventType, agentId, workspaceId.
 */
export function createModuleLogger(module: string) {
  return logger.child({ module });
}

export type Logger = pino.Logger;
