import { promises as fs } from "fs";
import { NextResponse } from "next/server";
import { corsHeaders, jsonResponse, optionsResponse } from "@/lib/api";
import {
  getArchiveAttachmentById,
  getArchiveAttachmentPath,
} from "@/lib/archiveAttachments";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const file = await getArchiveAttachmentById(id);
    if (!file) {
      return jsonResponse({ message: "المرفق غير موجود" }, 404);
    }

    const filePath = getArchiveAttachmentPath(file);
    const data = await fs.readFile(filePath);
    const body = new Uint8Array(data);

    return new NextResponse(body, {
      status: 200,
      headers: {
        ...corsHeaders(),
        "Content-Type": file.mimeType,
        "Content-Length": String(body.length),
        "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(file.originalName)}`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل قراءة الملف";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
