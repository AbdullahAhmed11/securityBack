import { NextResponse } from "next/server";

function allowedOrigins(): string[] {
  const fromEnv = (process.env.CLIENT_URL || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const defaults = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://security-weld.vercel.app",
    "https://securityback.onrender.com",
  ];

  return [...new Set([...fromEnv, ...defaults])];
}

export function corsHeaders(requestOrigin?: string | null) {
  const allowed = allowedOrigins();
  const origin =
    requestOrigin && allowed.includes(requestOrigin)
      ? requestOrigin
      : allowed[0];

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
    Vary: "Origin",
  };
}

export function jsonResponse(
  data: unknown,
  status = 200,
  requestOrigin?: string | null
) {
  return NextResponse.json(data, {
    status,
    headers: corsHeaders(requestOrigin),
  });
}

export function optionsResponse(requestOrigin?: string | null) {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(requestOrigin),
  });
}
