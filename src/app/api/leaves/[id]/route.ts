import { jsonResponse, optionsResponse } from "@/lib/api";
import { pickLeaveFields, toLeaveDTO } from "@/lib/leave";
import {
  deleteLeave,
  getLeaveById,
  updateLeave,
} from "@/lib/leavesRepo";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const leave = await getLeaveById(id);
    if (!leave) {
      return jsonResponse({ message: "الإجازة غير موجودة" }, 404);
    }
    return jsonResponse(toLeaveDTO(leave));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل الإجازة";
    return jsonResponse({ message }, 500);
  }
}

export async function PUT(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { error, data } = pickLeaveFields(body, { partial: true });

    if (error) {
      return jsonResponse({ message: error }, 400);
    }

    if (!data || Object.keys(data).length === 0) {
      return jsonResponse({ message: "لا توجد بيانات للتحديث" }, 400);
    }

    const leave = await updateLeave(id, data);
    if (!leave) {
      return jsonResponse({ message: "الإجازة غير موجودة" }, 404);
    }

    return jsonResponse(toLeaveDTO(leave));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحديث الإجازة";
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
    const deleted = await deleteLeave(id);
    if (!deleted) {
      return jsonResponse({ message: "الإجازة غير موجودة" }, 404);
    }
    return jsonResponse({ id });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل حذف الإجازة";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
