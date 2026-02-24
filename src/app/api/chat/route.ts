// Gravity Claw | Auto-generated file
// Source spec references: Gravity_Claw_Backend_Architecture §3.2
// Purpose: Chat/message endpoint — send messages to agents
// Date: 2026-02-24

import { NextRequest, NextResponse } from 'next/server';
import { getApp } from '@/src/core/init';
import { withAuth } from '@/src/core/auth/middleware';
import { z } from 'zod';

const SendMessageSchema = z.object({
  agentId: z.string().uuid(),
  message: z.string().min(1),
  conversationId: z.string().uuid().optional(),
  stream: z.boolean().optional(),
});

/**
 * POST /api/chat — Send a message to an agent
 *
 * Non-streaming: Returns full JSON response
 * Streaming: Returns SSE stream (when stream=true)
 */
export async function POST(req: NextRequest) {
  return withAuth(req, async () => {
    const body = await req.json();
    const parsed = SendMessageSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: parsed.error.issues },
        { status: 400 }
      );
    }

    const container = await getApp();

    // Streaming response using SSE
    if (parsed.data.stream) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            const result = await container.orchestrator.sendMessage(
              parsed.data.agentId,
              parsed.data.message,
              {
                conversationId: parsed.data.conversationId,
                onStream: (chunk) => {
                  const sseData = `data: ${JSON.stringify(chunk)}\n\n`;
                  controller.enqueue(encoder.encode(sseData));
                },
              }
            );

            // Send final message with metadata
            const finalData = `data: ${JSON.stringify({
              type: 'done',
              conversationId: result.conversationId,
              tokenUsage: result.tokenUsage,
              iterations: result.iterations,
            })}\n\n`;
            controller.enqueue(encoder.encode(finalData));
            controller.close();
          } catch (err) {
            const errData = `data: ${JSON.stringify({
              type: 'error',
              message: (err as Error).message,
            })}\n\n`;
            controller.enqueue(encoder.encode(errData));
            controller.close();
          }
        },
      });

      return new Response(stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    }

    // Non-streaming response
    try {
      const result = await container.orchestrator.sendMessage(
        parsed.data.agentId,
        parsed.data.message,
        { conversationId: parsed.data.conversationId }
      );

      return NextResponse.json({
        conversationId: result.conversationId,
        response: result.responseContent,
        tokenUsage: result.tokenUsage,
        iterations: result.iterations,
      });
    } catch (err) {
      return NextResponse.json(
        { error: (err as Error).message },
        { status: 500 }
      );
    }
  });
}
