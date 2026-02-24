// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §3.5
// Purpose: Provider listing endpoint
// Date: 2026-02-24

import { NextRequest, NextResponse } from 'next/server';
import { getApp } from '@/src/core/init';
import { withAuth } from '@/src/core/auth/middleware';

/**
 * GET /api/providers — List all registered providers and their models
 */
export async function GET(req: NextRequest) {
  return withAuth(req, async () => {
    const container = await getApp();
    const providers = container.providerRegistry.listProviders();
    return NextResponse.json({ providers });
  });
}
