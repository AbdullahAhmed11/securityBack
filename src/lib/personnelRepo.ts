import { createId, readJsonFile, writeJsonFile } from "@/lib/store";
import type { PersonInput, PersonRecord } from "@/lib/person";

const FILE = "personnel.json";

async function load(): Promise<PersonRecord[]> {
  return readJsonFile<PersonRecord[]>(FILE, []);
}

async function save(people: PersonRecord[]) {
  await writeJsonFile(FILE, people);
}

export async function listPersonnel(q?: string) {
  const people = await load();
  const sorted = [...people].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  if (!q?.trim()) return sorted;

  const query = q.trim().toLowerCase();
  return sorted.filter(
    (p) =>
      p.name.toLowerCase().includes(query) ||
      p.number.toLowerCase().includes(query) ||
      p.rank.toLowerCase().includes(query) ||
      p.unit.toLowerCase().includes(query)
  );
}

export async function getPersonnelById(id: string) {
  const people = await load();
  return people.find((p) => p.id === id) ?? null;
}

export async function createPersonnel(input: PersonInput) {
  const people = await load();

  if (people.some((p) => p.number === input.number)) {
    throw new Error("رقم الفرد مستخدم مسبقاً");
  }

  const now = new Date().toISOString();
  const person: PersonRecord = {
    id: createId("p"),
    ...input,
    createdAt: now,
    updatedAt: now,
  };

  people.push(person);
  await save(people);
  return person;
}

export async function updatePersonnel(id: string, patch: Partial<PersonInput>) {
  const people = await load();
  const index = people.findIndex((p) => p.id === id);
  if (index === -1) return null;

  if (patch.number) {
    const duplicate = people.some(
      (p) => p.number === patch.number && p.id !== id
    );
    if (duplicate) {
      throw new Error("رقم الفرد مستخدم مسبقاً");
    }
  }

  people[index] = {
    ...people[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  await save(people);
  return people[index];
}

export async function deletePersonnel(id: string) {
  const people = await load();
  const index = people.findIndex((p) => p.id === id);
  if (index === -1) return false;

  people.splice(index, 1);
  await save(people);
  return true;
}

export async function countPersonnel() {
  const people = await load();
  return people.length;
}

export async function seedPersonnel(items: PersonInput[]) {
  const people = await load();
  if (people.length > 0) {
    return { seeded: false as const, count: people.length, people };
  }

  const now = new Date().toISOString();
  const created = items.map((item) => ({
    id: createId("p"),
    ...item,
    createdAt: now,
    updatedAt: now,
  }));

  await save(created);
  return { seeded: true as const, count: created.length, people: created };
}
