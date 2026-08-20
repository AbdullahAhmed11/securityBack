import { jsonResponse, optionsResponse } from "@/lib/api";
import { pickExcellenceFields, toExcellenceDTO } from "@/lib/excellence";
import { createExcellence, listExcellence } from "@/lib/excellenceRepo";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const personId = searchParams.get("personId") || undefined;

    const records = await listExcellence({ personId });
    return jsonResponse(records.map(toExcellenceDTO));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل التميز";
    return jsonResponse({ message }, 500);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { error, data } = pickExcellenceFields(body);

    if (error || !data) {
      return jsonResponse({ message: error ?? "بيانات غير صالحة" }, 400);
    }

    const record = await createExcellence({
      personId: data.personId!,
      status: data.status || "تميز أداء",
      reason: data.reason!,
      date: data.date!,
      notes: data.notes ?? "",
    });

    return jsonResponse(toExcellenceDTO(record), 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تسجيل التميز";
    const status = message.includes("غير موجود") ? 404 : 500;
    return jsonResponse({ message }, status);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
