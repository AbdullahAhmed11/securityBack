import { jsonResponse, optionsResponse } from "@/lib/api";
import { pickLeaveFields, toLeaveDTO } from "@/lib/leave";
import { createLeave, listLeaves } from "@/lib/leavesRepo";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const personId = searchParams.get("personId") || undefined;
    const status = searchParams.get("status") || undefined;

    const leaves = await listLeaves({ personId, status });
    return jsonResponse(leaves.map(toLeaveDTO));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل الإجازات";
    return jsonResponse({ message }, 500);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { error, data } = pickLeaveFields(body);

    if (error || !data) {
      return jsonResponse({ message: error ?? "بيانات غير صالحة" }, 400);
    }

    const leave = await createLeave({
      personId: data.personId!,
      batch: data.batch ?? "",
      departureDate: data.departureDate!,
      durationDays: Number(data.durationDays),
      expectedReturnDate: data.expectedReturnDate ?? "",
      actualReturnDate: data.actualReturnDate ?? "",
      returnStatus: data.returnStatus ?? "pending",
      notes: data.notes ?? "",
    });

    return jsonResponse(toLeaveDTO(leave), 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تسجيل الإجازة";
    const status = message.includes("غير موجود") ? 404 : 500;
    return jsonResponse({ message }, status);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
