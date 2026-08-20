import { promises as fs } from "fs";
import { NextResponse } from "next/server";
import { corsHeaders, jsonResponse, optionsResponse } from "@/lib/api";
import { getReportFileById, getStoredFilePath } from "@/lib/reportFiles";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const file = await getReportFileById(id);
    if (!file) {
      return jsonResponse({ message: "الملف غير موجود" }, 404);
    }

    const filePath = getStoredFilePath(file);
    const data = await fs.readFile(filePath);
    const body = new Uint8Array(data);

    return new NextResponse(body, {
      status: 200,
      headers: {
        ...corsHeaders(),
        "Content-Type": file.mimeType,
        "Content-Length": String(data.length),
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
