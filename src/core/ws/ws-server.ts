// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_System_Integration_Map §1, Gravity_Claw_Backend_Architecture §9
// Purpose: WebSocket server for real-time event broadcasting and chat streaming
// Date: 2026-02-24

import { WebSocketServer, WebSocket } from 'ws';
import { createModuleLogger } from '@/src/core/logger';
import { SystemEventBus } from '@/src/core/events/event-bus';
import { getAuthToken } from '@/src/core/auth/middleware';

const log = createModuleLogger('ws-server');

interface AuthenticatedSocket extends WebSocket {
  isAuthenticated?: boolean;
  subscriptions?: Set<string>;
}

/**
 * GravityWebSocketServer — Real-time event broadcasting.
 *
 * Per System Integration Map §1:
 * - WebSocket channel for live feed events
 * - Streaming chat token relay
 * - Agent status updates
 *
 * Per Backend Architecture §9:
 * - Auth token validation on handshake
 * - Subscription-based event filtering
 */
export class GravityWebSocketServer {
  private wss: WebSocketServer | null = null;
  private eventBus: SystemEventBus;
  private clients: Set<AuthenticatedSocket> = new Set();

  constructor(eventBus: SystemEventBus) {
    this.eventBus = eventBus;
  }

  /**
   * Start the WebSocket server.
   */
  start(port: number): void {
    this.wss = new WebSocketServer({ port });

    this.wss.on('connection', (ws: AuthenticatedSocket, req) => {
      log.info({ remoteAddress: req.socket.remoteAddress }, 'WebSocket connection attempt');

      ws.isAuthenticated = false;
      ws.subscriptions = new Set(['*']); // Subscribe to all by default

      // Auth handshake: first message must be auth token
      ws.on('message', (raw) => {
        try {
          const msg = JSON.parse(raw.toString());

          if (!ws.isAuthenticated) {
            if (msg.type === 'auth' && msg.token === getAuthToken()) {
              ws.isAuthenticated = true;
              this.clients.add(ws);
              ws.send(JSON.stringify({ type: 'auth', status: 'ok' }));
              log.info('WebSocket client authenticated');
            } else {
              ws.send(
                JSON.stringify({ type: 'auth', status: 'error', message: 'Invalid token' })
              );
              ws.close(4001, 'Unauthorized');
            }
            return;
          }

          // Handle subscriptions
          if (msg.type === 'subscribe') {
            ws.subscriptions?.add(msg.channel);
          }
          if (msg.type === 'unsubscribe') {
            ws.subscriptions?.delete(msg.channel);
          }
        } catch (err) {
          log.warn({ error: err }, 'Invalid WebSocket message');
        }
      });

      ws.on('close', () => {
        this.clients.delete(ws);
        log.debug('WebSocket client disconnected');
      });

      ws.on('error', (err) => {
        log.error({ error: err }, 'WebSocket error');
        this.clients.delete(ws);
      });

      // Auto-disconnect if not authenticated within 5s
      setTimeout(() => {
        if (!ws.isAuthenticated) {
          ws.close(4001, 'Auth timeout');
        }
      }, 5000);
    });

    // Subscribe to event bus and broadcast
    this.setupEventForwarding();

    log.info({ port }, 'WebSocket server started');
  }

  /**
   * Broadcast a message to all authenticated clients.
   */
  broadcast(channel: string, data: unknown): void {
    const message = JSON.stringify({
      type: 'event',
      channel,
      data,
      timestamp: Date.now(),
    });

    for (const client of this.clients) {
      if (
        client.readyState === WebSocket.OPEN &&
        client.isAuthenticated &&
        (client.subscriptions?.has('*') || client.subscriptions?.has(channel))
      ) {
        client.send(message);
      }
    }
  }

  /**
   * Send a chat stream chunk to clients subscribed to a specific agent.
   */
  sendStreamChunk(agentId: string, chunk: { delta: string; finishReason?: string }): void {
    this.broadcast(`chat:${agentId}`, chunk);
  }

  /**
   * Stop the WebSocket server.
   */
  stop(): void {
    for (const client of this.clients) {
      client.close(1001, 'Server shutting down');
    }
    this.clients.clear();
    this.wss?.close();
    this.wss = null;
    log.info('WebSocket server stopped');
  }

  get connectedClients(): number {
    return this.clients.size;
  }

  // ─── Private ───────────────────────────────────────────────────────────────

  private setupEventForwarding(): void {
    // Forward live feed events
    this.eventBus.on('live_feed.event', (payload) => {
      this.broadcast('live_feed', payload);
    });

    // Forward agent status changes
    const agentEvents = [
      'agent.spawned',
      'agent.thinking',
      'agent.streaming',
      'agent.iteration.complete',
      'agent.error',
      'agent.terminated',
    ] as const;

    for (const event of agentEvents) {
      this.eventBus.on(event, (payload) => {
        this.broadcast('agent_status', { event, ...payload });
      });
    }

    // Forward provider events
    this.eventBus.on('provider.called', (payload) => {
      this.broadcast('provider', { event: 'provider.called', ...payload });
    });

    this.eventBus.on('provider.failover', (payload) => {
      this.broadcast('provider', { event: 'provider.failover', ...payload });
    });
  }
}
