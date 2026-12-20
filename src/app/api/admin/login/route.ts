import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  checkAdminCredentials,
  generateSessionToken,
  getAdminConfig,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  const config = getAdminConfig();
  if (!config) {
    // No built-in login exists; the admin must be set up in .env.local first.
    return NextResponse.json(
      { success: false, code: "not_configured", message: "Admin login is not set up" },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request" }, { status: 400 });
  }

  if (!checkAdminCredentials(config, body.email, body.password)) {
    return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: generateSessionToken(config),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_SECONDS,
    path: "/",
  });
  return response;
}
