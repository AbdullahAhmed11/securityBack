import { jsonResponse, optionsResponse } from "@/lib/api";
import { toLeaveDTO, type LeaveReturnStatus } from "@/lib/leave";
import { returnFromLeave } from "@/lib/leavesRepo";

type Params = { params: Promise<{ id: string }> };

export async function POST(req: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await req.json();
    const { actualReturnDate, returnStatus, notes } = body as {
      actualReturnDate?: string;
      returnStatus?: LeaveReturnStatus;
      notes?: string;
    };

    if (!actualReturnDate || !returnStatus) {
      return jsonResponse(
        { message: "تاريخ العودة وحالة العودة مطلوبان" },
        400
      );
    }

    const leave = await returnFromLeave(id, {
      actualReturnDate,
      returnStatus,
      notes,
    });

    if (!leave) {
      return jsonResponse({ message: "الإجازة غير موجودة" }, 404);
    }

    return jsonResponse(toLeaveDTO(leave));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تسجيل العودة";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
