import { jsonResponse, optionsResponse } from "@/lib/api";
import { pickDutyFields, toDutyDTO } from "@/lib/duty";
import { createDuty, listDuties } from "@/lib/dutiesRepo";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const personId = searchParams.get("personId") || undefined;
    const date = searchParams.get("date") || undefined;
    const dutyType = searchParams.get("dutyType") || undefined;

    const duties = await listDuties({ personId, date, dutyType });
    return jsonResponse(duties.map(toDutyDTO));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل الخدمات";
    return jsonResponse({ message }, 500);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { error, data } = pickDutyFields(body);

    if (error || !data) {
      return jsonResponse({ message: error ?? "بيانات غير صالحة" }, 400);
    }

    const duty = await createDuty({
      personId: data.personId!,
      date: data.date!,
      dutyType: data.dutyType!,
      location: data.location ?? "",
      period: data.period || "صباحي",
      notes: data.notes ?? "",
    });

    return jsonResponse(toDutyDTO(duty), 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تسجيل الخدمة";
    const status = message.includes("غير موجود") ? 404 : 500;
    return jsonResponse({ message }, status);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
