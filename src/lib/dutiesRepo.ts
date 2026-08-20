import { createId, readJsonFile, writeJsonFile } from "@/lib/store";
import { getPersonnelById, listPersonnel } from "@/lib/personnelRepo";
import type { DutyInput, DutyRecord } from "@/lib/duty";

const FILE = "duties.json";

async function load(): Promise<DutyRecord[]> {
  return readJsonFile<DutyRecord[]>(FILE, []);
}

async function save(duties: DutyRecord[]) {
  await writeJsonFile(FILE, duties);
}

export async function listDuties(filters?: {
  personId?: string;
  date?: string;
  dutyType?: string;
}) {
  let duties = await load();

  if (filters?.personId) {
    duties = duties.filter((d) => d.personId === filters.personId);
  }
  if (filters?.date) {
    duties = duties.filter((d) => d.date === filters.date);
  }
  if (filters?.dutyType) {
    duties = duties.filter((d) => d.dutyType === filters.dutyType);
  }

  return [...duties].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getDutyById(id: string) {
  const duties = await load();
  return duties.find((d) => d.id === id) ?? null;
}

export async function createDuty(input: DutyInput) {
  const person = await getPersonnelById(input.personId);
  if (!person) {
    throw new Error("الفرد غير موجود");
  }

  const now = new Date().toISOString();
  const duty: DutyRecord = {
    id: createId("d"),
    personId: input.personId,
    date: input.date,
    dutyType: input.dutyType,
    location: input.location ?? "",
    period: input.period || "صباحي",
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  };

  const duties = await load();
  duties.push(duty);
  await save(duties);
  return duty;
}

export async function updateDuty(id: string, patch: Partial<DutyInput>) {
  const duties = await load();
  const index = duties.findIndex((d) => d.id === id);
  if (index === -1) return null;

  if (patch.personId) {
    const person = await getPersonnelById(patch.personId);
    if (!person) {
      throw new Error("الفرد غير موجود");
    }
  }

  duties[index] = {
    ...duties[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  await save(duties);
  return duties[index];
}

export async function deleteDuty(id: string) {
  const duties = await load();
  const index = duties.findIndex((d) => d.id === id);
  if (index === -1) return false;

  duties.splice(index, 1);
  await save(duties);
  return true;
}

export async function seedDuties(
  items: Array<Omit<DutyInput, "personId"> & { personNumber: string }>
) {
  const duties = await load();
  if (duties.length > 0) {
    return { seeded: false as const, count: duties.length, duties };
  }

  const people = await listPersonnel();
  const byNumber = new Map(people.map((p) => [p.number, p.id]));

  const now = new Date().toISOString();
  const created: DutyRecord[] = [];

  for (const item of items) {
    const personId = byNumber.get(item.personNumber);
    if (!personId) continue;

    const { personNumber: _, ...rest } = item;
    created.push({
      id: createId("d"),
      personId,
      ...rest,
      createdAt: now,
      updatedAt: now,
    });
  }

  await save(created);
  return { seeded: true as const, count: created.length, duties: created };
}
