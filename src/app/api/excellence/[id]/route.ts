import { jsonResponse, optionsResponse } from "@/lib/api";
import { pickExcellenceFields, toExcellenceDTO } from "@/lib/excellence";
import {
  deleteExcellence,
  getExcellenceById,
  updateExcellence,
} from "@/lib/excellenceRepo";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const record = await getExcellenceById(id);
    if (!record) {
      return jsonResponse({ message: "واقعة التميز غير موجودة" }, 404);
    }
    return jsonResponse(toExcellenceDTO(record));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل التميز";
    return jsonResponse({ message }, 500);
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { error, data } = pickExcellenceFields(body, { partial: true });

    if (error) {
      return jsonResponse({ message: error }, 400);
    }

    if (!data || Object.keys(data).length === 0) {
      return jsonResponse({ message: "لا توجد بيانات للتحديث" }, 400);
    }

    const record = await updateExcellence(id, data);
    if (!record) {
      return jsonResponse({ message: "واقعة التميز غير موجودة" }, 404);
    }

    return jsonResponse(toExcellenceDTO(record));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحديث التميز";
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
    const deleted = await deleteExcellence(id);
    if (!deleted) {
      return jsonResponse({ message: "واقعة التميز غير موجودة" }, 404);
    }
    return jsonResponse({ id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل حذف التميز";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
