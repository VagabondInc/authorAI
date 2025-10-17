import { NextRequest } from "next/server";

const defaultOrigins = [
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://jtm.local",
  "http://jtm.local:3000",
  "https://jtm.local",
  "https://jtm.local:3000",
];

const normalizeOrigin = (origin: string) => origin.trim().replace(/\/$/, "");

const envOrigins = (process.env.ALLOWED_ORIGINS ?? process.env.NEXT_PUBLIC_ALLOWED_ORIGINS)
  ?.split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = new Set<string>([
  ...defaultOrigins.map(normalizeOrigin),
  ...(envOrigins ?? []),
]);

const allowMethods = ["GET", "POST", "OPTIONS"];

const allowHeaders = [
  "Authorization",
  "Content-Type",
  "OpenAI-Beta",
  "Accept",
  "Origin",
  "X-Requested-With",
];

export function buildCorsHeaders(request: NextRequest) {
  const origin = request.headers.get("origin");
  const normalizedOrigin = origin ? normalizeOrigin(origin) : null;
  const allowedOrigin = normalizedOrigin && allowedOrigins.has(normalizedOrigin)
    ? origin
    : Array.from(allowedOrigins)[0] ?? "http://jtm.local";

  return {
    "Access-Control-Allow-Origin": allowedOrigin,
    "Access-Control-Allow-Credentials": "true",
    "Access-Control-Allow-Methods": allowMethods.join(","),
    "Access-Control-Allow-Headers": allowHeaders.join(","),
  } as Record<string, string>;
}

export function corsPreflight(request: NextRequest) {
  const headers = buildCorsHeaders(request);
  return new Response(null, {
    status: 204,
    headers,
  });
}
