import { jsonResponse, optionsResponse } from "@/lib/api";
import {
  listArchiveAttachments,
  saveArchiveAttachment,
  toArchiveAttachmentDTO,
} from "@/lib/archiveAttachments";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const documentId = searchParams.get("documentId") || undefined;
    const files = await listArchiveAttachments(documentId);
    return jsonResponse(files.map(toArchiveAttachmentDTO));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل المرفقات";
    return jsonResponse({ message }, 500);
  }
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");
    const documentId = String(form.get("documentId") || "");

    if (!(file instanceof File)) {
      return jsonResponse({ message: "الملف مطلوب" }, 400);
    }
    if (!documentId) {
      return jsonResponse({ message: "معرّف المستند مطلوب" }, 400);
    }

    const notes = String(form.get("notes") || "");
    const saved = await saveArchiveAttachment({
      file,
      documentId,
      notes,
    });

    return jsonResponse(toArchiveAttachmentDTO(saved), 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل رفع المرفق";
    const status =
      message.includes("غير موجود") ||
      message.includes("غير مسموح") ||
      message.includes("أكبر")
        ? 400
        : 500;
    return jsonResponse({ message }, status);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
