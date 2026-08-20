import { jsonResponse, optionsResponse } from "@/lib/api";
import {
  listReportFiles,
  saveReportUpload,
  toReportFileDTO,
} from "@/lib/reportFiles";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reportType = searchParams.get("reportType") || undefined;
    const files = await listReportFiles(reportType);
    return jsonResponse(files.map(toReportFileDTO));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل الملفات";
    return jsonResponse({ message }, 500);
  }
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return jsonResponse({ message: "الملف مطلوب" }, 400);
    }

    const reportType = String(form.get("reportType") || "general");
    const notes = String(form.get("notes") || "");

    const saved = await saveReportUpload({
      file,
      reportType,
      notes,
    });

    return jsonResponse(toReportFileDTO(saved), 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل رفع الملف";
    const status =
      message.includes("غير مسموح") || message.includes("أكبر") ? 400 : 500;
    return jsonResponse({ message }, status);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
