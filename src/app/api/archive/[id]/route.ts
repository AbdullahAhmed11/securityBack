import { jsonResponse, optionsResponse } from "@/lib/api";
import { pickArchiveFields, toArchiveDTO } from "@/lib/archive";
import {
  deleteArchive,
  getArchiveById,
  updateArchive,
} from "@/lib/archiveRepo";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const doc = await getArchiveById(id);
    if (!doc) {
      return jsonResponse({ message: "المستند غير موجود" }, 404);
    }
    return jsonResponse(toArchiveDTO(doc));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل المستند";
    return jsonResponse({ message }, 500);
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { error, data } = pickArchiveFields(body, { partial: true });

    if (error) {
      return jsonResponse({ message: error }, 400);
    }

    if (!data || Object.keys(data).length === 0) {
      return jsonResponse({ message: "لا توجد بيانات للتحديث" }, 400);
    }

    const doc = await updateArchive(id, data);
    if (!doc) {
      return jsonResponse({ message: "المستند غير موجود" }, 404);
    }

    return jsonResponse(toArchiveDTO(doc));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحديث المستند";
    const status = message.includes("غير موجود") ? 404 : 500;
    return jsonResponse({ message }, status);
  }
}

export async function PATCH(req: Request, ctx: Params) {
  return PUT(req, ctx);
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const deleted = await deleteArchive(id);
    if (!deleted) {
      return jsonResponse({ message: "المستند غير موجود" }, 404);
    }
    return jsonResponse({ id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل حذف المستند";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
