import { createId, readJsonFile, writeJsonFile } from "@/lib/store";
import { getPersonnelById, updatePersonnel } from "@/lib/personnelRepo";
import {
  addDays,
  type LeaveInput,
  type LeaveRecord,
  type LeaveReturnStatus,
} from "@/lib/leave";

const FILE = "leaves.json";

async function load(): Promise<LeaveRecord[]> {
  return readJsonFile<LeaveRecord[]>(FILE, []);
}

async function save(leaves: LeaveRecord[]) {
  await writeJsonFile(FILE, leaves);
}

export async function listLeaves(filters?: {
  personId?: string;
  status?: string;
}) {
  let leaves = await load();

  if (filters?.personId) {
    leaves = leaves.filter((l) => l.personId === filters.personId);
  }
  if (filters?.status) {
    leaves = leaves.filter((l) => l.returnStatus === filters.status);
  }

  return [...leaves].sort((a, b) =>
    b.departureDate.localeCompare(a.departureDate)
  );
}

export async function getLeaveById(id: string) {
  const leaves = await load();
  return leaves.find((l) => l.id === id) ?? null;
}

export async function createLeave(input: LeaveInput) {
  const person = await getPersonnelById(input.personId);
  if (!person) {
    throw new Error("الفرد غير موجود");
  }

  const expectedReturnDate =
    input.expectedReturnDate ||
    addDays(input.departureDate, Number(input.durationDays));

  const now = new Date().toISOString();
  const leave: LeaveRecord = {
    id: createId("l"),
    personId: input.personId,
    batch: input.batch || "",
    departureDate: input.departureDate,
    durationDays: Number(input.durationDays),
    expectedReturnDate,
    actualReturnDate: input.actualReturnDate ?? "",
    returnStatus: input.returnStatus ?? "pending",
    notes: input.notes ?? "",
    createdAt: now,
    updatedAt: now,
  };

  const leaves = await load();
  leaves.push(leave);
  await save(leaves);

  if (leave.returnStatus === "pending") {
    await updatePersonnel(leave.personId, { presence: "on_leave" });
  }

  return leave;
}

export async function updateLeave(id: string, patch: Partial<LeaveInput>) {
  const leaves = await load();
  const index = leaves.findIndex((l) => l.id === id);
  if (index === -1) return null;

  if (patch.personId) {
    const person = await getPersonnelById(patch.personId);
    if (!person) {
      throw new Error("الفرد غير موجود");
    }
  }

  const next = {
    ...leaves[index],
    ...patch,
    updatedAt: new Date().toISOString(),
  };

  if (patch.durationDays !== undefined) {
    next.durationDays = Number(patch.durationDays);
  }

  if (
    (patch.departureDate || patch.durationDays) &&
    !patch.expectedReturnDate
  ) {
    next.expectedReturnDate = addDays(next.departureDate, next.durationDays);
  }

  leaves[index] = next;
  await save(leaves);

  if (next.returnStatus === "pending") {
    await updatePersonnel(next.personId, { presence: "on_leave" });
  } else if (patch.returnStatus && patch.returnStatus !== "pending") {
    await updatePersonnel(next.personId, { presence: "present" });
  }

  return next;
}

export async function returnFromLeave(
  id: string,
  payload: {
    actualReturnDate: string;
    returnStatus: LeaveReturnStatus;
    notes?: string;
  }
) {
  if (payload.returnStatus === "pending") {
    throw new Error("حالة العودة غير صالحة");
  }

  return updateLeave(id, {
    actualReturnDate: payload.actualReturnDate,
    returnStatus: payload.returnStatus,
    notes: payload.notes,
  });
}

export async function deleteLeave(id: string) {
  const leaves = await load();
  const index = leaves.findIndex((l) => l.id === id);
  if (index === -1) return false;

  const [removed] = leaves.splice(index, 1);
  await save(leaves);

  if (removed.returnStatus === "pending") {
    const stillPending = leaves.some(
      (l) => l.personId === removed.personId && l.returnStatus === "pending"
    );
    if (!stillPending) {
      await updatePersonnel(removed.personId, { presence: "present" });
    }
  }

  return true;
}

export async function countLeaves() {
  return (await load()).length;
}

export async function seedLeaves(
  items: Array<Omit<LeaveInput, "personId"> & { personNumber: string }>
) {
  const leaves = await load();
  if (leaves.length > 0) {
    return { seeded: false as const, count: leaves.length, leaves };
  }

  const { listPersonnel } = await import("@/lib/personnelRepo");
  const people = await listPersonnel();
  const byNumber = new Map(people.map((p) => [p.number, p.id]));

  const now = new Date().toISOString();
  const created: LeaveRecord[] = [];

  for (const item of items) {
    const personId = byNumber.get(item.personNumber);
    if (!personId) continue;

    const { personNumber: _, ...rest } = item;
    created.push({
      id: createId("l"),
      personId,
      ...rest,
      createdAt: now,
      updatedAt: now,
    });
  }

  await save(created);

  for (const leave of created) {
    if (leave.returnStatus === "pending") {
      await updatePersonnel(leave.personId, { presence: "on_leave" });
    }
  }

  return { seeded: true as const, count: created.length, leaves: created };
}
