import { jsonResponse, optionsResponse } from "@/lib/api";
import { listArchive } from "@/lib/archiveRepo";
import { listDuties } from "@/lib/dutiesRepo";
import { listExcellence } from "@/lib/excellenceRepo";
import { listLeaves } from "@/lib/leavesRepo";
import { listPersonnel } from "@/lib/personnelRepo";

const REPORT_TYPES = [
  "people",
  "leaves",
  "duties",
  "excellence",
  "archive",
] as const;

type ReportType = (typeof REPORT_TYPES)[number];

const titles: Record<ReportType, string> = {
  people: "تقرير الأفراد",
  leaves: "تقرير الإجازات",
  duties: "تقرير الخدمات",
  excellence: "تقرير العسكري المتميز",
  archive: "تقرير الأرشيف",
};

function inRange(date: string, dateFrom?: string, dateTo?: string) {
  if (dateFrom && date < dateFrom) return false;
  if (dateTo && date > dateTo) return false;
  return true;
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const type = (searchParams.get("type") || "people") as ReportType;
    const dateFrom = searchParams.get("dateFrom") || undefined;
    const dateTo = searchParams.get("dateTo") || undefined;
    const personId = searchParams.get("personId") || undefined;

    if (!REPORT_TYPES.includes(type)) {
      return jsonResponse(
        { message: "نوع التقرير غير صالح", types: REPORT_TYPES },
        400
      );
    }

    const people = await listPersonnel();
    const peopleById = new Map(people.map((p) => [p.id, p]));

    if (type === "people") {
      const rows = people
        .filter((p) => (personId ? p.id === personId : true))
        .map((p) => ({
          id: p.id,
          number: p.number,
          name: p.name,
          rank: p.rank,
          specialty: p.specialty,
          unit: p.unit,
          presence: p.presence,
          presenceLabel: p.presence === "present" ? "موجود" : "في إجازة",
        }));

      return jsonResponse({ type, title: titles[type], rows });
    }

    if (type === "leaves") {
      const leaves = await listLeaves({ personId });
      const rows = leaves
        .filter((l) => inRange(l.departureDate, dateFrom, dateTo))
        .map((l) => ({
          id: l.id,
          personId: l.personId,
          personName: peopleById.get(l.personId)?.name ?? "—",
          batch: l.batch,
          departureDate: l.departureDate,
          expectedReturnDate: l.expectedReturnDate,
          actualReturnDate: l.actualReturnDate,
          returnStatus: l.returnStatus,
        }));

      return jsonResponse({ type, title: titles[type], rows });
    }

    if (type === "duties") {
      const duties = await listDuties({ personId });
      const rows = duties
        .filter((d) => inRange(d.date, dateFrom, dateTo))
        .map((d) => ({
          id: d.id,
          date: d.date,
          personId: d.personId,
          personName: peopleById.get(d.personId)?.name ?? "—",
          dutyType: d.dutyType,
          location: d.location,
          period: d.period,
        }));

      return jsonResponse({ type, title: titles[type], rows });
    }

    if (type === "excellence") {
      const excellence = await listExcellence({ personId });
      const counts = new Map<string, number>();
      for (const e of excellence) {
        counts.set(e.personId, (counts.get(e.personId) ?? 0) + 1);
      }

      const rows = excellence
        .filter((e) => inRange(e.date, dateFrom, dateTo))
        .map((e) => ({
          id: e.id,
          personId: e.personId,
          personName: peopleById.get(e.personId)?.name ?? "—",
          reason: e.reason,
          date: e.date,
          status: e.status,
          count: counts.get(e.personId) ?? 1,
        }));

      return jsonResponse({ type, title: titles[type], rows });
    }

    // archive
    const docs = await listArchive({ personId });
    const rows = docs
      .filter((d) => inRange(d.date, dateFrom, dateTo))
      .map((d) => ({
        id: d.id,
        serialNumber: d.serialNumber,
        date: d.date,
        type: d.type,
        subject: d.subject,
        fromEntity: d.fromEntity,
        toEntity: d.toEntity,
        personId: d.personId,
        personName: d.personId
          ? peopleById.get(d.personId)?.name ?? "—"
          : "—",
      }));

    return jsonResponse({ type, title: titles[type], rows });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "فشل تحميل التقرير";
    return jsonResponse({ message }, 500);
  }
}

export async function OPTIONS() {
  return optionsResponse();
}
