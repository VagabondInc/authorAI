import { randomUUID } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { buildCorsHeaders, corsPreflight } from "@/lib/cors";

const SessionBodySchema = z.object({
  deviceId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

const CHATKIT_URL = "https://api.openai.com/v1/chatkit/sessions";

export async function OPTIONS(request: NextRequest) {
  return corsPreflight(request);
}

export async function POST(request: NextRequest) {
  const body = SessionBodySchema.parse(await request.json());

  const {
    OPENAI_API_KEY,
    CHATKIT_WORKFLOW_ID,
    CHATKIT_DOMAIN_KEY,
    CHATKIT_WORKFLOW_VERSION,
  } = process.env;

  if (!OPENAI_API_KEY) {
    return NextResponse.json(
      { error: "Missing OPENAI_API_KEY" },
      { status: 500, headers: buildCorsHeaders(request) },
    );
  }

  if (!CHATKIT_WORKFLOW_ID) {
    return NextResponse.json(
      { error: "Missing CHATKIT_WORKFLOW_ID" },
      { status: 500, headers: buildCorsHeaders(request) },
    );
  }

  const payload: Record<string, unknown> = {
    workflow: { id: CHATKIT_WORKFLOW_ID },
    user: body.deviceId ?? randomUUID(),
  };

  if (CHATKIT_WORKFLOW_VERSION) {
    payload.workflow = {
      id: CHATKIT_WORKFLOW_ID,
      version: Number(CHATKIT_WORKFLOW_VERSION),
    };
  }

  if (CHATKIT_DOMAIN_KEY) {
    payload.domain = { key: CHATKIT_DOMAIN_KEY };
  }

  if (body.metadata) {
    payload.metadata = body.metadata;
  }

  const response = await fetch(CHATKIT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENAI_API_KEY}`,
      "OpenAI-Beta": "chatkit_beta=v1",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const text = await response.text();
    return NextResponse.json(
      {
        error: "Failed to create ChatKit session",
        details: text,
      },
      {
        status: response.status,
        statusText: response.statusText,
        headers: buildCorsHeaders(request),
      },
    );
  }

  const json = await response.json();

  return NextResponse.json(json, {
    headers: buildCorsHeaders(request),
  });
}
