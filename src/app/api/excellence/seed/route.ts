import { jsonResponse, optionsResponse } from "@/lib/api";
import { toExcellenceDTO } from "@/lib/excellence";
import { seedExcellence } from "@/lib/excellenceRepo";

/** Seed from frontend dashboard sample excellence (matched by person number) */
const seedItems = [
  {
    personNumber: "1001",
    status: "تميز أداء",
    reason: "حسن الأداء في الحراسة",
    date: "2026-08-01",
    notes: "",
  },
  {
    personNumber: "1001",
    status: "تميز أمني",
    reason: "ضبط موقف أمني",
    date: "2026-09-15",
    notes: "واقعة ثانية — لا تعديل على السابقة",
  },
  {
    personNumber: "1003",
    status: "تميز قيادي",
    reason: "إدارة نقطة التفتيش بكفاءة",
    date: "2026-07-20",
    notes: "",
  },
  {
    personNumber: "1006",
    status: "تميز أداء",
    reason: "التزام ودقة في التقارير",
    date: "2026-06-05",
    notes: "",
  },
];

export async function POST() {
  try {
    const result = await seedExcellence(seedItems);

    if (!result.seeded) {
      return jsonResponse({
        message: "قاعدة البيانات تحتوي على وقائع تميز بالفعل",
        count: result.count,
      });
    }

    return jsonResponse(
      {
        message: "تم إدخال بيانات التميز التجريبية",
        count: result.count,
        excellence: result.records.map(toExcellenceDTO),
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
