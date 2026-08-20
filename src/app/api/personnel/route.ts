import { jsonResponse, optionsResponse } from "@/lib/api";
import { pickPersonFields, toPersonDTO } from "@/lib/person";
import { createPersonnel, listPersonnel } from "@/lib/personnelRepo";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q")?.trim() || undefined;
    const people = await listPersonnel(q);
    return jsonResponse(people.map(toPersonDTO));
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل الأفراد";
    return jsonResponse({ message }, 500);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { error, data } = pickPersonFields(body);

    if (error || !data) {
      return jsonResponse({ message: error ?? "بيانات غير صالحة" }, 400);
    }

    const person = await createPersonnel({
      number: data.number!,
      name: data.name!,
      rank: data.rank ?? "",
      specialty: data.specialty ?? "",
      unit: data.unit ?? "",
      birthDate: data.birthDate ?? "",
      enlistmentDate: data.enlistmentDate ?? "",
      dischargeDate: data.dischargeDate ?? "",
      notes: data.notes ?? "",
      presence: data.presence ?? "present",
    });

    return jsonResponse(toPersonDTO(person), 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل إضافة الفرد";
    const status = message.includes("مستخدم مسبقاً") ? 400 : 500;
    return jsonResponse({ message }, status);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
