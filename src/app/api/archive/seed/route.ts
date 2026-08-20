import { jsonResponse, optionsResponse } from "@/lib/api";
import { toArchiveDTO } from "@/lib/archive";
import { seedArchive } from "@/lib/archiveRepo";

/** Seed from frontend dashboard sample documents */
const seedItems = [
  {
    serialNumber: "ARC-2026-0001",
    date: "2026-07-01",
    type: "محضر" as const,
    fromEntity: "نقطة التفتيش الشمالية",
    toEntity: "قسم الأمن",
    subject: "محضر واقعة تفتيش",
    personNumber: "1003",
    notes: "",
  },
  {
    serialNumber: "ARC-2026-0002",
    date: "2026-07-15",
    type: "مذكرة" as const,
    fromEntity: "قسم الأمن",
    toEntity: "القيادة",
    subject: "مذكرة موقف الإجازات",
    personNumber: null,
    notes: "",
  },
  {
    serialNumber: "ARC-2026-0003",
    date: "2026-08-01",
    type: "جواب" as const,
    fromEntity: "القيادة",
    toEntity: "قسم الأمن",
    subject: "جواب بشأن التعليمات الجديدة",
    personNumber: null,
    notes: "",
  },
  {
    serialNumber: "ARC-2026-0004",
    date: "2026-08-05",
    type: "تعليمات" as const,
    fromEntity: "القيادة",
    toEntity: "جميع الوحدات",
    subject: "تعليمات العمل خلال فترة الذروة",
    personNumber: null,
    notes: "",
  },
  {
    serialNumber: "ARC-2026-0005",
    date: "2026-08-10",
    type: "قرار" as const,
    fromEntity: "قسم الأمن",
    toEntity: "الأفراد",
    subject: "قرار تكريم المتميزين",
    personNumber: "1001",
    notes: "مرتبط بأحمد محمود",
  },
];

export async function POST() {
  try {
    const result = await seedArchive(seedItems);

    if (!result.seeded) {
      return jsonResponse({
        message: "قاعدة البيانات تحتوي على مستندات بالفعل",
        count: result.count,
      });
    }

    return jsonResponse(
      {
        message: "تم إدخال بيانات الأرشيف التجريبية",
        count: result.count,
        documents: result.docs.map(toArchiveDTO),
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
