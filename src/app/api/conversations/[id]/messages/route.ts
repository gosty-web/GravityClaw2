// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §3.3
// Purpose: Conversation messages retrieval by ID
// Date: 2026-02-24

import { NextRequest, NextResponse } from 'next/server';
import { getApp } from '@/src/core/init';
import { withAuth } from '@/src/core/auth/middleware';

/**
 * GET /api/conversations/[id]/messages — Get messages for a conversation
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  return withAuth(req, async () => {
    const { id } = await params;
    const container = await getApp();
    const limit = parseInt(req.nextUrl.searchParams.get('limit') || '100');
    const offset = parseInt(req.nextUrl.searchParams.get('offset') || '0');

    const messages = container.orchestrator.getConversationMessages(
      id,
      limit,
      offset
    );

    return NextResponse.json({ messages });
  });
}
