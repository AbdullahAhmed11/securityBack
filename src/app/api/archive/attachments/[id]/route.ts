import { jsonResponse, optionsResponse } from "@/lib/api";
import {
  deleteArchiveAttachment,
  getArchiveAttachmentById,
  toArchiveAttachmentDTO,
} from "@/lib/archiveAttachments";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const file = await getArchiveAttachmentById(id);
    if (!file) {
      return jsonResponse({ message: "المرفق غير موجود" }, 404);
    }
    return jsonResponse(toArchiveAttachmentDTO(file));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل المرفق";
    return jsonResponse({ message }, 500);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const deleted = await deleteArchiveAttachment(id);
    if (!deleted) {
      return jsonResponse({ message: "المرفق غير موجود" }, 404);
    }
    return jsonResponse({ id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل حذف المرفق";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
