import { jsonResponse, optionsResponse } from "@/lib/api";
import { toLeaveDTO } from "@/lib/leave";
import { seedLeaves } from "@/lib/leavesRepo";

/** Seed from frontend dashboard sample leaves (matched by person number) */
const seedItems = [
  {
    personNumber: "1001",
    batch: "دفعة أ",
    departureDate: "2026-05-01",
    durationDays: 7,
    expectedReturnDate: "2026-05-08",
    actualReturnDate: "2026-05-08",
    returnStatus: "on_time" as const,
    notes: "",
  },
  {
    personNumber: "1001",
    batch: "دفعة ب",
    departureDate: "2026-07-10",
    durationDays: 8,
    expectedReturnDate: "2026-07-18",
    actualReturnDate: "2026-07-18",
    returnStatus: "on_time" as const,
    notes: "",
  },
  {
    personNumber: "1002",
    batch: "دفعة ج",
    departureDate: "2026-08-10",
    durationDays: 7,
    expectedReturnDate: "2026-08-17",
    actualReturnDate: "",
    returnStatus: "pending" as const,
    notes: "إجازة دورية بعد 21 يوم خدمة",
  },
  {
    personNumber: "1005",
    batch: "دفعة ج",
    departureDate: "2026-08-12",
    durationDays: 8,
    expectedReturnDate: "2026-08-20",
    actualReturnDate: "",
    returnStatus: "pending" as const,
    notes: "",
  },
  {
    personNumber: "1003",
    batch: "دفعة أ",
    departureDate: "2026-06-15",
    durationDays: 7,
    expectedReturnDate: "2026-06-22",
    actualReturnDate: "2026-06-24",
    returnStatus: "late" as const,
    notes: "تأخر يومين — خصم من الإجازة التالية",
  },
  {
    personNumber: "1004",
    batch: "دفعة ب",
    departureDate: "2026-04-01",
    durationDays: 7,
    expectedReturnDate: "2026-04-08",
    actualReturnDate: "2026-04-10",
    returnStatus: "extended" as const,
    notes: "تمديد يومين لظرف عائلي",
  },
];

export async function POST() {
  try {
    const result = await seedLeaves(seedItems);

    if (!result.seeded) {
      return jsonResponse({
        message: "قاعدة البيانات تحتوي على إجازات بالفعل",
        count: result.count,
      });
    }

    return jsonResponse(
      {
        message: "تم إدخال بيانات الإجازات التجريبية",
        count: result.count,
        leaves: result.leaves.map(toLeaveDTO),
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
