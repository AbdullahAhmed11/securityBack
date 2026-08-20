export type LeaveReturnStatus =
  | "pending"
  | "on_time"
  | "late"
  | "extended"
  | "deducted";

export interface LeaveRecord {
  id: string;
  personId: string;
  batch: string;
  departureDate: string;
  durationDays: number;
  expectedReturnDate: string;
  actualReturnDate: string;
  returnStatus: LeaveReturnStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type LeaveInput = Omit<LeaveRecord, "id" | "createdAt" | "updatedAt">;

export type LeaveDTO = Omit<LeaveRecord, "createdAt" | "updatedAt">;

export const LEAVE_FIELDS = [
  "personId",
  "batch",
  "departureDate",
  "durationDays",
  "expectedReturnDate",
  "actualReturnDate",
  "returnStatus",
  "notes",
] as const;

export function toLeaveDTO(leave: LeaveRecord): LeaveDTO {
  return {
    id: leave.id,
    personId: leave.personId,
    batch: leave.batch,
    departureDate: leave.departureDate,
    durationDays: leave.durationDays,
    expectedReturnDate: leave.expectedReturnDate,
    actualReturnDate: leave.actualReturnDate,
    returnStatus: leave.returnStatus,
    notes: leave.notes,
  };
}

export function pickLeaveFields(
  body: Record<string, unknown>,
  { partial = false }: { partial?: boolean } = {}
) {
  const data: Partial<LeaveInput> = {};

  for (const key of LEAVE_FIELDS) {
    if (body[key] !== undefined) {
      data[key] = body[key] as never;
    }
  }

  if (data.durationDays !== undefined) {
    data.durationDays = Number(data.durationDays);
  }

  if (!partial) {
    if (!data.personId || !data.departureDate || !data.durationDays) {
      return {
        error: "الفرد وتاريخ النزول ومدة الإجازة مطلوبة" as const,
        data: null,
      };
    }
  }

  return { error: null, data };
}

export function addDays(dateStr: string, days: number) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
