import { jsonResponse, optionsResponse } from "@/lib/api";
import { pickArchiveFields, toArchiveDTO } from "@/lib/archive";
import { createArchive, listArchive } from "@/lib/archiveRepo";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type") || undefined;
    const q = searchParams.get("q") || undefined;
    const personId = searchParams.get("personId") || undefined;

    const docs = await listArchive({ type, q, personId });
    return jsonResponse(docs.map(toArchiveDTO));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل الأرشيف";
    return jsonResponse({ message }, 500);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { error, data } = pickArchiveFields(body);

    if (error || !data) {
      return jsonResponse({ message: error ?? "بيانات غير صالحة" }, 400);
    }

    const doc = await createArchive({
      date: data.date!,
      type: data.type || "مذكرة",
      fromEntity: data.fromEntity ?? "",
      toEntity: data.toEntity ?? "",
      subject: data.subject!,
      personId: data.personId ?? null,
      notes: data.notes ?? "",
    });

    return jsonResponse(toArchiveDTO(doc), 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تسجيل المستند";
    const status = message.includes("غير موجود") ? 404 : 500;
    return jsonResponse({ message }, status);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
