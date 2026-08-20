export type PresenceStatus = "present" | "on_leave";

export interface PersonRecord {
  id: string;
  number: string;
  name: string;
  rank: string;
  specialty: string;
  unit: string;
  birthDate: string;
  enlistmentDate: string;
  dischargeDate: string;
  notes: string;
  presence: PresenceStatus;
  createdAt: string;
  updatedAt: string;
}

export type PersonInput = Omit<PersonRecord, "id" | "createdAt" | "updatedAt">;

export type PersonDTO = Omit<PersonRecord, "createdAt" | "updatedAt">;

export const PERSON_FIELDS = [
  "number",
  "name",
  "rank",
  "specialty",
  "unit",
  "birthDate",
  "enlistmentDate",
  "dischargeDate",
  "notes",
  "presence",
] as const;

export function toPersonDTO(person: PersonRecord): PersonDTO {
  return {
    id: person.id,
    number: person.number,
    name: person.name,
    rank: person.rank,
    specialty: person.specialty,
    unit: person.unit,
    birthDate: person.birthDate,
    enlistmentDate: person.enlistmentDate,
    dischargeDate: person.dischargeDate,
    notes: person.notes,
    presence: person.presence,
  };
}

export function pickPersonFields(
  body: Record<string, unknown>,
  { partial = false }: { partial?: boolean } = {}
) {
  const data: Partial<PersonInput> = {};

  for (const key of PERSON_FIELDS) {
    if (body[key] !== undefined) {
      data[key] = body[key] as never;
    }
  }

  if (!partial) {
    if (!data.number || !data.name) {
      return { error: "رقم الفرد والاسم مطلوبان" as const, data: null };
    }
  }

  return { error: null, data };
}
