import { jsonResponse, optionsResponse } from "@/lib/api";
import { toDutyDTO } from "@/lib/duty";
import { seedDuties } from "@/lib/dutiesRepo";

/** Seed from frontend dashboard sample duties (matched by person number) */
const seedItems = [
  {
    personNumber: "1001",
    date: "2026-08-14",
    dutyType: "حراسة",
    location: "بوابة القسم",
    period: "صباحي",
    notes: "",
  },
  {
    personNumber: "1003",
    date: "2026-08-14",
    dutyType: "تفتيش",
    location: "نقطة التفتيش الشمالية",
    period: "مسائي",
    notes: "",
  },
  {
    personNumber: "1004",
    date: "2026-08-13",
    dutyType: "دورية",
    location: "المحيط الغربي",
    period: "ليلي",
    notes: "دورية مشتركة",
  },
  {
    personNumber: "1006",
    date: "2026-08-13",
    dutyType: "مراقبة",
    location: "نقطة التفتيش الجنوبية",
    period: "صباحي",
    notes: "",
  },
  {
    personNumber: "1001",
    date: "2026-08-12",
    dutyType: "استقبال",
    location: "قسم الأمن",
    period: "صباحي",
    notes: "",
  },
  {
    personNumber: "1003",
    date: "2026-08-11",
    dutyType: "حراسة",
    location: "المخزن",
    period: "مسائي",
    notes: "",
  },
];

export async function POST() {
  try {
    const result = await seedDuties(seedItems);

    if (!result.seeded) {
      return jsonResponse({
        message: "قاعدة البيانات تحتوي على خدمات بالفعل",
        count: result.count,
      });
    }

    return jsonResponse(
      {
        message: "تم إدخال بيانات الخدمات التجريبية",
        count: result.count,
        duties: result.duties.map(toDutyDTO),
      },
      201
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل إدخال البيانات";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
