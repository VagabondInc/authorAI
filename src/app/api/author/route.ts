import { NextRequest } from "next/server";
import { z } from "zod";

import { authorWorkflow } from "@/lib/agents/book-author";
import { buildCorsHeaders, corsPreflight } from "@/lib/cors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BodySchema = z.object({
  concept: z
    .string({ required_error: "A concept is required." })
    .min(3, "Please provide a longer concept description."),
});

export async function OPTIONS(request: NextRequest) {
  return corsPreflight(request);
}

export async function POST(request: NextRequest) {
  let concept: string;
  try {
    const body = await request.json();
    ({ concept } = BodySchema.parse(body));
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: "Invalid request payload",
        details: error instanceof Error ? error.message : "Unknown error",
      }),
      {
        status: 400,
        headers: {
          ...buildCorsHeaders(request),
          "Content-Type": "application/json",
        },
      },
    );
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const event of authorWorkflow(concept)) {
          controller.enqueue(
            encoder.encode(`event: message\ndata: ${JSON.stringify(event)}\n\n`),
          );
        }

        controller.enqueue(encoder.encode("event: done\ndata: {}\n\n"));
        controller.close();
      } catch (error) {
        controller.enqueue(
          encoder.encode(
            `event: error\ndata: ${JSON.stringify({
              message:
                error instanceof Error
                  ? error.message
                  : "Author workflow failed.",
            })}\n\n`,
          ),
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      ...buildCorsHeaders(request),
      "Content-Type": "text/event-stream",
      Connection: "keep-alive",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
