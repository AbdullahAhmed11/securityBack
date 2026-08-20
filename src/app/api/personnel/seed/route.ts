import { jsonResponse, optionsResponse } from "@/lib/api";
import { toPersonDTO, type PersonInput } from "@/lib/person";
import { seedPersonnel } from "@/lib/personnelRepo";

const seedPeople: PersonInput[] = [
  {
    number: "1001",
    name: "أحمد محمود علي",
    rank: "عريف",
    specialty: "أمن",
    unit: "قسم الأمن",
    birthDate: "1998-03-12",
    enlistmentDate: "2018-06-01",
    dischargeDate: "2026-06-01",
    notes: "",
    presence: "present",
  },
  {
    number: "1002",
    name: "محمد حسن إبراهيم",
    rank: "جندي",
    specialty: "حراسة",
    unit: "الحراسة",
    birthDate: "2000-07-22",
    enlistmentDate: "2020-01-15",
    dischargeDate: "2027-01-15",
    notes: "",
    presence: "on_leave",
  },
  {
    number: "1003",
    name: "خالد سعيد عبدالله",
    rank: "رقيب",
    specialty: "مرور",
    unit: "نقطة التفتيش الشمالية",
    birthDate: "1995-11-05",
    enlistmentDate: "2015-09-01",
    dischargeDate: "2025-09-01",
    notes: "قائد نقطة",
    presence: "present",
  },
  {
    number: "1004",
    name: "عمر يوسف فتحي",
    rank: "جندي",
    specialty: "أمن",
    unit: "الدوريات",
    birthDate: "2001-01-30",
    enlistmentDate: "2021-03-10",
    dischargeDate: "2028-03-10",
    notes: "",
    presence: "present",
  },
  {
    number: "1005",
    name: "ياسر كمال حسين",
    rank: "عريف",
    specialty: "اتصالات",
    unit: "قسم الأمن",
    birthDate: "1997-08-18",
    enlistmentDate: "2017-05-20",
    dischargeDate: "2025-05-20",
    notes: "",
    presence: "on_leave",
  },
  {
    number: "1006",
    name: "مصطفى عادل محمود",
    rank: "رقيب أول",
    specialty: "أمن",
    unit: "نقطة التفتيش الجنوبية",
    birthDate: "1993-04-09",
    enlistmentDate: "2013-02-01",
    dischargeDate: "2024-02-01",
    notes: "",
    presence: "present",
  },
];

export async function POST() {
  try {
    const result = await seedPersonnel(seedPeople);

    if (!result.seeded) {
      return jsonResponse({
        message: "قاعدة البيانات تحتوي على أفراد بالفعل",
        count: result.count,
      });
    }

    return jsonResponse(
      {
        message: "تم إدخال البيانات التجريبية",
        count: result.count,
        people: result.people.map(toPersonDTO),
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
