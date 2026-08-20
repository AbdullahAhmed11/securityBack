import { jsonResponse, optionsResponse } from "@/lib/api";
import { deleteReportFile, getReportFileById } from "@/lib/reportFiles";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const file = await getReportFileById(id);
    if (!file) {
      return jsonResponse({ message: "الملف غير موجود" }, 404);
    }
    const { toReportFileDTO } = await import("@/lib/reportFiles");
    return jsonResponse(toReportFileDTO(file));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل الملف";
    return jsonResponse({ message }, 500);
  }
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const deleted = await deleteReportFile(id);
    if (!deleted) {
      return jsonResponse({ message: "الملف غير موجود" }, 404);
    }
    return jsonResponse({ id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل حذف الملف";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
