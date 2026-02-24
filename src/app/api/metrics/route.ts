// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §11
// Purpose: Prometheus metrics endpoint
// Date: 2026-02-24

import { NextResponse } from 'next/server';
import { getMetrics, getMetricsContentType } from '@/src/core/telemetry';

/**
 * GET /api/metrics — Prometheus scrape endpoint
 */
export async function GET() {
  const metrics = await getMetrics();
  return new NextResponse(metrics, {
    headers: { 'Content-Type': getMetricsContentType() },
  });
}
