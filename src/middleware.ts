import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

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

function corsHeaders(requestOrigin?: string | null) {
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

function jsonError(
  message: string,
  status: number,
  requestOrigin?: string | null
) {
  return NextResponse.json(
    { message },
    { status, headers: corsHeaders(requestOrigin) }
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const requestOrigin = request.headers.get("origin");

  if (!pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  if (request.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 204,
      headers: corsHeaders(requestOrigin),
    });
  }

  if (pathname === "/api/health" || pathname === "/api/auth/login") {
    const res = NextResponse.next();
    const headers = corsHeaders(requestOrigin);
    for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
    return res;
  }

  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : request.cookies.get("token")?.value;

  if (!token) {
    return jsonError("يجب تسجيل الدخول", 401, requestOrigin);
  }

  try {
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || "dev_secret_change_in_production"
    );
    const { payload } = await jwtVerify(token, secret);
    const role = String(payload.role || "");
    const isWrite = ["POST", "PUT", "PATCH", "DELETE"].includes(
      request.method
    );

    if (isWrite && role !== "admin") {
      return jsonError("غير مصرح — صلاحية المشاهدة فقط", 403, requestOrigin);
    }

    const res = NextResponse.next();
    const headers = corsHeaders(requestOrigin);
    for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
    return res;
  } catch {
    return jsonError(
      "جلسة غير صالحة — سجّل الدخول مرة أخرى",
      401,
      requestOrigin
    );
  }
}

export const config = {
  matcher: "/api/:path*",
};
