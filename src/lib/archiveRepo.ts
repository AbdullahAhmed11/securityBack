import { createId, readJsonFile, writeJsonFile } from "@/lib/store";
import { getPersonnelById, listPersonnel } from "@/lib/personnelRepo";
import {
  nextSerial,
  type ArchiveInput,
  type ArchiveDocument,
  type DocumentType,
} from "@/lib/archive";

const FILE = "archive.json";

async function load(): Promise<ArchiveDocument[]> {
  return readJsonFile<ArchiveDocument[]>(FILE, []);
}

async function save(docs: ArchiveDocument[]) {
  await writeJsonFile(FILE, docs);
}

export async function listArchive(filters?: {
  type?: string;
  q?: string;
  personId?: string;
}) {
  let docs = await load();

  if (filters?.type) {
    docs = docs.filter((d) => d.type === filters.type);
  }
  if (filters?.personId) {
    docs = docs.filter((d) => d.personId === filters.personId);
  }
  if (filters?.q?.trim()) {
    const q = filters.q.trim().toLowerCase();
    docs = docs.filter(
      (d) =>
        d.serialNumber.toLowerCase().includes(q) ||
        d.subject.toLowerCase().includes(q) ||
        d.fromEntity.toLowerCase().includes(q) ||
        d.toEntity.toLowerCase().includes(q)
    );
  }

  return [...docs].sort((a, b) =>
    b.serialNumber.localeCompare(a.serialNumber)
  );
}

export async function getArchiveById(id: string) {
  const docs = await load();
  return docs.find((d) => d.id === id) ?? null;
}

export async function createArchive(input: ArchiveInput) {
  if (input.personId) {
    const person = await getPersonnelById(input.personId);
    if (!person) {
      throw new Error("الفرد غير موجود");
    }
  }

  const docs = await load();
  const now = new Date().toISOString();
  const doc: ArchiveDocument = {
    id: createId("doc"),
    serialNumber: nextSerial(docs),
    date: input.date,
    type: input.type || "مذكرة",
    fromEntity: input.fromEntity ?? "",
    toEntity: input.toEntity ?? "",
    subject: input.subject,
    personId: input.personId ?? null,
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  };

  docs.push(doc);
  await save(docs);
  return doc;
}

export async function updateArchive(id: string, patch: Partial<ArchiveInput>) {
  const docs = await load();
  const index = docs.findIndex((d) => d.id === id);
  if (index === -1) return null;

  if (patch.personId) {
    const person = await getPersonnelById(patch.personId);
    if (!person) {
      throw new Error("الفرد غير موجود");
    }
  }

  docs[index] = {
    ...docs[index],
    ...patch,
    personId:
      patch.personId === undefined ? docs[index].personId : patch.personId,
    updatedAt: new Date().toISOString(),
  };

  await save(docs);
  return docs[index];
}

export async function deleteArchive(id: string) {
  const docs = await load();
  const index = docs.findIndex((d) => d.id === id);
  if (index === -1) return false;

  docs.splice(index, 1);
  await save(docs);

  const { deleteAttachmentsForDocument } = await import(
    "@/lib/archiveAttachments"
  );
  await deleteAttachmentsForDocument(id);

  return true;
}

export async function seedArchive(
  items: Array<
    Omit<ArchiveInput, "personId"> & {
      personNumber?: string | null;
      serialNumber: string;
    }
  >
) {
  const docs = await load();
  if (docs.length > 0) {
    return { seeded: false as const, count: docs.length, docs };
  }

  const people = await listPersonnel();
  const byNumber = new Map(people.map((p) => [p.number, p.id]));

  const now = new Date().toISOString();
  const created: ArchiveDocument[] = [];

  for (const item of items) {
    const personId = item.personNumber
      ? byNumber.get(item.personNumber) ?? null
      : null;

    created.push({
      id: createId("doc"),
      serialNumber: item.serialNumber,
      date: item.date,
      type: item.type as DocumentType,
      fromEntity: item.fromEntity,
      toEntity: item.toEntity,
      subject: item.subject,
      personId,
      notes: item.notes ?? "",
      createdAt: now,
      updatedAt: now,
    });
  }

  await save(created);
  return { seeded: true as const, count: created.length, docs: created };
}
