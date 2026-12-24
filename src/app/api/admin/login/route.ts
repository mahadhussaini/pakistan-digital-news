import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  checkAdminCredentials,
  createSession,
  getAdminConfig,
} from "@/lib/auth";
import { clientIp, getLoginLimiter } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const config = getAdminConfig();
  if (!config) {
    // No built-in login exists; the admin must be set up in .env.local first.
    return NextResponse.json(
      { success: false, code: "not_configured", message: "Admin login is not set up" },
      { status: 503 }
    );
  }

  const limiter = getLoginLimiter();
  const ip = clientIp(request);
  const retryAfter = await limiter.retryAfter(ip);
  if (retryAfter > 0) {
    return NextResponse.json(
      { success: false, code: "too_many_attempts", message: "Too many failed attempts. Try again later." },
      { status: 429, headers: { "Retry-After": String(retryAfter) } }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request" }, { status: 400 });
  }

  if (!checkAdminCredentials(config, body.email, body.password)) {
    await limiter.recordFailure(ip);
    return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 });
  }

  await limiter.reset(ip);

  let token: string;
  try {
    token = await createSession(config);
  } catch (error) {
    console.error("Error creating admin session:", error);
    return NextResponse.json({ success: false, message: (error as Error).message }, { status: 500 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
  return response;
}
