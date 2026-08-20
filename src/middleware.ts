import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": CLIENT_URL,
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
  };
}

function jsonError(message: string, status: number) {
  return NextResponse.json(
    { message },
    { status, headers: corsHeaders() }
  );
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  if (request.method === "OPTIONS") {
    return new NextResponse(null, { status: 204, headers: corsHeaders() });
  }

  if (pathname === "/api/health" || pathname === "/api/auth/login") {
    return NextResponse.next();
  }

  const authHeader = request.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : request.cookies.get("token")?.value;

  if (!token) {
    return jsonError("يجب تسجيل الدخول", 401);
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
      return jsonError("غير مصرح — صلاحية المشاهدة فقط", 403);
    }

    return NextResponse.next();
  } catch {
    return jsonError("جلسة غير صالحة — سجّل الدخول مرة أخرى", 401);
  }
}

export const config = {
  matcher: "/api/:path*",
};
