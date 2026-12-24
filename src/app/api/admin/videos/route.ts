import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { createStoredVideo, getStoredVideos } from "@/lib/storage";
import { parseVideoInput } from "@/lib/video-input";
import { contentChanged } from "@/lib/content";

const unauthorized = () =>
  NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

export async function GET() {
  if (!(await getAdminSession())) return unauthorized();
  return NextResponse.json({ success: true, videos: await getStoredVideos() });
}

export async function POST(request: NextRequest) {
  if (!(await getAdminSession())) return unauthorized();

  try {
    const parsed = parseVideoInput(await request.json());
    if (!parsed.ok) {
      return NextResponse.json({ success: false, message: parsed.message }, { status: 400 });
    }
    const video = await createStoredVideo(parsed.fields);
    contentChanged("videos");
    return NextResponse.json({ success: true, video }, { status: 201 });
  } catch (error) {
    console.error("Error creating video:", error);
    return NextResponse.json({ success: false, message: "Failed to save video" }, { status: 500 });
  }
}
