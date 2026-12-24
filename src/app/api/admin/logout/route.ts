import { NextRequest, NextResponse } from "next/server";
import { ADMIN_COOKIE_NAME, deleteAllSessions, endSession, getAdminSession } from "@/lib/auth";

function clearCookie(response: NextResponse): NextResponse {
  response.cookies.set({ name: ADMIN_COOKIE_NAME, value: "", httpOnly: true, maxAge: 0, path: "/" });
  return response;
}

/**
 * Logs out. With ?everywhere=1, ends every admin session on every device
 * (only a signed-in admin can do that).
 */
export async function POST(request: NextRequest) {
  const everywhere = request.nextUrl.searchParams.get("everywhere") === "1";

  if (everywhere) {
    if (!(await getAdminSession())) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }
    await deleteAllSessions();
  } else {
    await endSession(request.cookies.get(ADMIN_COOKIE_NAME)?.value);
  }

  return clearCookie(NextResponse.json({ success: true, message: "Logged out successfully" }));
}
