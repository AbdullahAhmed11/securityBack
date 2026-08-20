export interface ExcellenceRecord {
  id: string;
  personId: string;
  status: string;
  reason: string;
  date: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type ExcellenceInput = Omit<
  ExcellenceRecord,
  "id" | "createdAt" | "updatedAt"
>;

export type ExcellenceDTO = Omit<ExcellenceRecord, "createdAt" | "updatedAt">;

export const EXCELLENCE_FIELDS = [
  "personId",
  "status",
  "reason",
  "date",
  "notes",
] as const;

export function toExcellenceDTO(record: ExcellenceRecord): ExcellenceDTO {
  return {
    id: record.id,
    personId: record.personId,
    status: record.status,
    reason: record.reason,
    date: record.date,
    notes: record.notes,
  };
}

export function pickExcellenceFields(
  body: Record<string, unknown>,
  { partial = false }: { partial?: boolean } = {}
) {
  const data: Partial<ExcellenceInput> = {};

  for (const key of EXCELLENCE_FIELDS) {
    if (body[key] !== undefined) {
      data[key] = body[key] as never;
    }
  }

  if (!partial) {
    if (!data.personId || !data.reason || !data.date) {
      return {
        error: "الفرد وسبب التميز والتاريخ مطلوبة" as const,
        data: null,
      };
    }
  }

  return { error: null, data };
}
