import { NextRequest } from 'next/server';
import { realtimeBus, type RealtimeEvent } from '@/lib/realtime-bus';
import { isAdminAuthenticated } from '@/lib/security';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  if (!isAdminAuthenticated(request)) {
    return new Response('Unauthorized', { status: 401 });
  }

  const encoder = new TextEncoder();
  let cleanup: (() => void) | undefined;

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: RealtimeEvent) => {
        try {
          controller.enqueue(encoder.encode(`data: ${JSON.stringify(event)}\n\n`));
        } catch {
          cleanup?.();
        }
      };

      const onEvent = (event: RealtimeEvent) => send(event);
      realtimeBus.on('event', onEvent);

      send({ type: 'ping', data: { ts: Date.now() } });
      const heartbeat = setInterval(() => {
        send({ type: 'ping', data: { ts: Date.now() } });
      }, 20_000);

      cleanup = () => {
        clearInterval(heartbeat);
        realtimeBus.off('event', onEvent);
      };

      request.signal.addEventListener('abort', () => {
        cleanup?.();
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
    cancel() {
      cleanup?.();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
    },
  });
}
