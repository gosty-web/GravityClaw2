// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §3.1
// Purpose: Agent CRUD and lifecycle API routes
// Date: 2026-02-24

import { NextRequest, NextResponse } from 'next/server';
import { getApp } from '@/src/core/init';
import { withAuth } from '@/src/core/auth/middleware';
import { z } from 'zod';

const CreateAgentSchema = z.object({
  name: z.string().min(1).max(100),
  role: z.string().optional(),
  model: z.string().optional(),
  providerId: z.string().optional(),
  soul: z.string().optional(),
  workspaceId: z.string().optional(),
  maxIterations: z.number().min(1).max(100).optional(),
});

/**
 * GET /api/agents — List all agents (with optional workspace filter)
 */
export async function GET(req: NextRequest) {
  return withAuth(req, async () => {
    const container = await getApp();
    const workspaceId = req.nextUrl.searchParams.get('workspaceId');

    if (workspaceId) {
      const agents = container.orchestrator.listAgents(workspaceId);
      return NextResponse.json({ agents });
    }

    // Return agents for all workspaces (or default)
    const agents = container.orchestrator.listAgents(
      container.orchestrator.ensureDefaultWorkspace()
    );
    return NextResponse.json({ agents });
  });
}

/**
 * POST /api/agents — Create (spawn) a new agent
 */
export async function POST(req: NextRequest) {
  return withAuth(req, async () => {
    const body = await req.json();
    const parsed = CreateAgentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.issues },
        { status: 400 }
      );
    }

    const container = await getApp();
    const workspaceId =
      parsed.data.workspaceId ||
      container.orchestrator.ensureDefaultWorkspace();

    const agentId = container.orchestrator.spawnAgent({
      workspaceId,
      name: parsed.data.name,
      role: parsed.data.role,
      model: parsed.data.model,
      providerId: parsed.data.providerId,
      soul: parsed.data.soul,
      maxIterations: parsed.data.maxIterations,
    });

    const agent = container.orchestrator.getAgent(agentId);
    return NextResponse.json({ agent }, { status: 201 });
  });
}
