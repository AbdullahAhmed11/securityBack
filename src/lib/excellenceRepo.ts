import { createId, readJsonFile, writeJsonFile } from "@/lib/store";
import { getPersonnelById, listPersonnel } from "@/lib/personnelRepo";
import type { ExcellenceInput, ExcellenceRecord } from "@/lib/excellence";

const FILE = "excellence.json";

async function load(): Promise<ExcellenceRecord[]> {
  return readJsonFile<ExcellenceRecord[]>(FILE, []);
}

async function save(records: ExcellenceRecord[]) {
  await writeJsonFile(FILE, records);
}

export async function listExcellence(filters?: { personId?: string }) {
  let records = await load();

  if (filters?.personId) {
    records = records.filter((r) => r.personId === filters.personId);
  }

  return [...records].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getExcellenceById(id: string) {
  const records = await load();
  return records.find((r) => r.id === id) ?? null;
}

export async function createExcellence(input: ExcellenceInput) {
  const person = await getPersonnelById(input.personId);
  if (!person) {
    throw new Error("الفرد غير موجود");
  }

  const now = new Date().toISOString();
  const record: ExcellenceRecord = {
    id: createId("e"),
    personId: input.personId,
    status: input.status || "تميز أداء",
    reason: input.reason,
    date: input.date,
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  };

  const records = await load();
  records.push(record);
  await save(records);
  return record;
}

export async function updateExcellence(
  id: string,
  patch: Partial<ExcellenceInput>
) {
  const records = await load();
  const index = records.findIndex((r) => r.id === id);
  if (index === -1) return null;

  if (patch.personId) {
    const person = await getPersonnelById(patch.personId);
    if (!person) {
      throw new Error("الفرد غير موجود");
    }
  }

  records[index] = {
    ...records[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  await save(records);
  return records[index];
}

export async function deleteExcellence(id: string) {
  const records = await load();
  const index = records.findIndex((r) => r.id === id);
  if (index === -1) return false;

  records.splice(index, 1);
  await save(records);
  return true;
}

export async function seedExcellence(
  items: Array<Omit<ExcellenceInput, "personId"> & { personNumber: string }>
) {
  const records = await load();
  if (records.length > 0) {
    return { seeded: false as const, count: records.length, records };
  }

  const people = await listPersonnel();
  const byNumber = new Map(people.map((p) => [p.number, p.id]));

  const now = new Date().toISOString();
  const created: ExcellenceRecord[] = [];

  for (const item of items) {
    const personId = byNumber.get(item.personNumber);
    if (!personId) continue;

    const { personNumber: _, ...rest } = item;
    created.push({
      id: createId("e"),
      personId,
      ...rest,
      createdAt: now,
      updatedAt: now,
    });
  }

  await save(created);
  return { seeded: true as const, count: created.length, records: created };
}
