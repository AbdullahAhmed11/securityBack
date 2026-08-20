export interface DutyRecord {
  id: string;
  personId: string;
  date: string;
  dutyType: string;
  location: string;
  period: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type DutyInput = Omit<DutyRecord, "id" | "createdAt" | "updatedAt">;

export type DutyDTO = Omit<DutyRecord, "createdAt" | "updatedAt">;

export const DUTY_FIELDS = [
  "personId",
  "date",
  "dutyType",
  "location",
  "period",
  "notes",
] as const;

export function toDutyDTO(duty: DutyRecord): DutyDTO {
  return {
    id: duty.id,
    personId: duty.personId,
    date: duty.date,
    dutyType: duty.dutyType,
    location: duty.location,
    period: duty.period,
    notes: duty.notes,
  };
}

export function pickDutyFields(
  body: Record<string, unknown>,
  { partial = false }: { partial?: boolean } = {}
) {
  const data: Partial<DutyInput> = {};

  for (const key of DUTY_FIELDS) {
    if (body[key] !== undefined) {
      data[key] = body[key] as never;
    }
  }

  if (!partial) {
    if (!data.personId || !data.dutyType || !data.date) {
      return {
        error: "الفرد ونوع الخدمة والتاريخ مطلوبة" as const,
        data: null,
      };
    }
  }

  return { error: null, data };
}
