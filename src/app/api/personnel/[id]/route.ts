import { jsonResponse, optionsResponse } from "@/lib/api";
import { pickPersonFields, toPersonDTO } from "@/lib/person";
import {
  deletePersonnel,
  getPersonnelById,
  updatePersonnel,
} from "@/lib/personnelRepo";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const person = await getPersonnelById(id);
    if (!person) {
      return jsonResponse({ message: "الفرد غير موجود" }, 404);
    }
    return jsonResponse(toPersonDTO(person));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل الفرد";
    return jsonResponse({ message }, 500);
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { error, data } = pickPersonFields(body, { partial: true });

    if (error) {
      return jsonResponse({ message: error }, 400);
    }

    if (!data || Object.keys(data).length === 0) {
      return jsonResponse({ message: "لا توجد بيانات للتحديث" }, 400);
    }

    const person = await updatePersonnel(id, data);
    if (!person) {
      return jsonResponse({ message: "الفرد غير موجود" }, 404);
    }

    return jsonResponse(toPersonDTO(person));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحديث الفرد";
    const status = message.includes("مستخدم مسبقاً") ? 400 : 500;
    return jsonResponse({ message }, status);
  }
}

export async function PATCH(req: Request, ctx: Params) {
  return PUT(req, ctx);
}

export async function DELETE(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const deleted = await deletePersonnel(id);
    if (!deleted) {
      return jsonResponse({ message: "الفرد غير موجود" }, 404);
    }
    return jsonResponse({ id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل حذف الفرد";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
