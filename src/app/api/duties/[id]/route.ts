import { jsonResponse, optionsResponse } from "@/lib/api";
import { pickDutyFields, toDutyDTO } from "@/lib/duty";
import { deleteDuty, getDutyById, updateDuty } from "@/lib/dutiesRepo";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const duty = await getDutyById(id);
    if (!duty) {
      return jsonResponse({ message: "الخدمة غير موجودة" }, 404);
    }
    return jsonResponse(toDutyDTO(duty));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل الخدمة";
    return jsonResponse({ message }, 500);
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { error, data } = pickDutyFields(body, { partial: true });

    if (error) {
      return jsonResponse({ message: error }, 400);
    }

    if (!data || Object.keys(data).length === 0) {
      return jsonResponse({ message: "لا توجد بيانات للتحديث" }, 400);
    }

    const duty = await updateDuty(id, data);
    if (!duty) {
      return jsonResponse({ message: "الخدمة غير موجودة" }, 404);
    }

    return jsonResponse(toDutyDTO(duty));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحديث الخدمة";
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
    const deleted = await deleteDuty(id);
    if (!deleted) {
      return jsonResponse({ message: "الخدمة غير موجودة" }, 404);
    }
    return jsonResponse({ id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل حذف الخدمة";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
