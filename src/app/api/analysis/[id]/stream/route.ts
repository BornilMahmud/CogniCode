import { NextRequest } from "next/server";
import { addStreamListener, removeStreamListener } from "@/app/api/upload/route";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    start(controller) {
      const listener = (data: string) => {
        try {
          controller.enqueue(encoder.encode(data));

          if (data.includes("event: complete") || data.includes("event: error")) {
            setTimeout(() => {
              try {
                controller.close();
              } catch {
                // Already closed
              }
            }, 100);
          }
        } catch {
          removeStreamListener(id, listener);
        }
      };

      addStreamListener(id, listener);

      controller.enqueue(
        encoder.encode(`event: connected\ndata: ${JSON.stringify({ analysisId: id })}\n\n`)
      );

      const cleanup = () => {
        removeStreamListener(id, listener);
      };

      const timeout = setTimeout(() => {
        cleanup();
        try {
          controller.enqueue(
            encoder.encode(
              `event: error\ndata: ${JSON.stringify({ message: "Analysis timed out" })}\n\n`
            )
          );
          controller.close();
        } catch {
          // Already closed
        }
      }, 300_000);

      const originalClose = controller.close.bind(controller);
      controller.close = () => {
        clearTimeout(timeout);
        cleanup();
        return originalClose();
      };
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
