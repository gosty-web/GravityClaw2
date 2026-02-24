// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §3.6
// Purpose: Live feed event listing endpoint
// Date: 2026-02-24

import { NextRequest, NextResponse } from 'next/server';
import { getApp } from '@/src/core/init';
import { withAuth } from '@/src/core/auth/middleware';

/**
 * GET /api/feed — Get recent live feed events
 */
export async function GET(req: NextRequest) {
  return withAuth(req, async () => {
    const container = await getApp();
    const workspaceId = req.nextUrl.searchParams.get('workspaceId') || undefined;
    const limit = parseInt(req.nextUrl.searchParams.get('limit') || '50');
    const offset = parseInt(req.nextUrl.searchParams.get('offset') || '0');

    const events = container.orchestrator.getLiveFeed(workspaceId, limit, offset);
    return NextResponse.json({ events });
  });
}
