// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §3
// Purpose: Health check and system status endpoint
// Date: 2026-02-24

import { NextRequest, NextResponse } from 'next/server';
import { getApp } from '@/src/core/init';

export async function GET(_req: NextRequest) {
  try {
    const container = await getApp();
    const providers = container.providerRegistry.listProviders();

    return NextResponse.json({
      status: 'ok',
      version: '0.1.0',
      timestamp: new Date().toISOString(),
      services: {
        database: container.isInitialized,
        eventBus: true,
        providers: providers.map((p) => ({ id: p.id, available: p.available })),
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: 'error',
        message: (err as Error).message,
      },
      { status: 500 }
    );
  }
}
