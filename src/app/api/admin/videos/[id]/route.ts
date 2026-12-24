import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { deleteStoredVideo, getStoredVideos, updateStoredVideo } from "@/lib/storage";
import { parseVideoInput } from "@/lib/video-input";
import { contentChanged } from "@/lib/content";

interface Params {
  params: { id: string };
}

const unauthorized = () =>
  NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
const notFound = () =>
  NextResponse.json({ success: false, message: "Video not found" }, { status: 404 });

export async function GET(_request: NextRequest, { params }: Params) {
  if (!(await getAdminSession())) return unauthorized();
  const video = (await getStoredVideos()).find((v) => v.id === params.id);
  return video ? NextResponse.json({ success: true, video }) : notFound();
}

export async function PUT(request: NextRequest, { params }: Params) {
  if (!(await getAdminSession())) return unauthorized();

  try {
    const parsed = parseVideoInput(await request.json());
    if (!parsed.ok) {
      return NextResponse.json({ success: false, message: parsed.message }, { status: 400 });
    }
    const updated = await updateStoredVideo(params.id, parsed.fields);
    if (!updated) return notFound();
    contentChanged("videos");
    return NextResponse.json({ success: true, video: updated });
  } catch (error) {
    console.error("Error updating video:", error);
    return NextResponse.json({ success: false, message: "Failed to save video" }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  if (!(await getAdminSession())) return unauthorized();

  try {
    const deleted = await deleteStoredVideo(params.id);
    if (!deleted) return notFound();
    contentChanged("videos");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting video:", error);
    return NextResponse.json({ success: false, message: "Failed to delete video" }, { status: 500 });
  }
}
