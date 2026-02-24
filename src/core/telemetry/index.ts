// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §11, Gravity_Claw_Dependencies_Stack_Declaration §8
// Purpose: Prometheus metrics and telemetry
// Date: 2026-02-24

import client from 'prom-client';

// Enable default system metrics
client.collectDefaultMetrics({ prefix: 'gravity_claw_' });

// ─── Custom Metrics ──────────────────────────────────────────────────────────

export const activeAgentsGauge = new client.Gauge({
  name: 'gravity_claw_active_agents',
  help: 'Number of agents not in idle or terminated state',
});

export const totalMessagesCounter = new client.Counter({
  name: 'gravity_claw_messages_total',
  help: 'Total messages processed',
  labelNames: ['role'],
});

export const providerCallsCounter = new client.Counter({
  name: 'gravity_claw_provider_calls_total',
  help: 'Total provider API calls',
  labelNames: ['provider', 'model'],
});

export const providerLatencyHistogram = new client.Histogram({
  name: 'gravity_claw_provider_latency_ms',
  help: 'Provider call latency in milliseconds',
  labelNames: ['provider'],
  buckets: [50, 100, 250, 500, 1000, 2500, 5000, 10000],
});

export const tokenUsageCounter = new client.Counter({
  name: 'gravity_claw_tokens_total',
  help: 'Total tokens consumed',
  labelNames: ['provider', 'type'],
});

export const toolExecutionsCounter = new client.Counter({
  name: 'gravity_claw_tool_executions_total',
  help: 'Total tool executions',
  labelNames: ['tool', 'status'],
});

export const liveFeedEventsCounter = new client.Counter({
  name: 'gravity_claw_live_feed_events_total',
  help: 'Total live feed events emitted',
  labelNames: ['event_type'],
});

/**
 * Get all metrics in Prometheus text format.
 */
export async function getMetrics(): Promise<string> {
  return client.register.metrics();
}

/**
 * Get metrics content type header.
 */
export function getMetricsContentType(): string {
  return client.register.contentType;
}
