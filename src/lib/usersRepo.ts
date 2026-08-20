import bcrypt from "bcryptjs";
import { createId, readJsonFile, writeJsonFile } from "@/lib/store";

const FILE = "users.json";

export type UserRole = "admin" | "sub_admin";

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  password: string;
  role: UserRole;
  createdAt: string;
  updatedAt: string;
}

export type PublicUser = Omit<UserRecord, "password">;

async function load(): Promise<UserRecord[]> {
  return readJsonFile<UserRecord[]>(FILE, []);
}

async function save(users: UserRecord[]) {
  await writeJsonFile(FILE, users);
}

export function toPublicUser(user: UserRecord): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function findUserByEmail(email: string) {
  const users = await load();
  return users.find((u) => u.email === email.toLowerCase()) ?? null;
}

export async function findUserById(id: string) {
  const users = await load();
  return users.find((u) => u.id === id) ?? null;
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
}) {
  const users = await load();
  const email = input.email.toLowerCase().trim();

  if (users.some((u) => u.email === email)) {
    throw new Error("User already exists");
  }

  const now = new Date().toISOString();
  const user: UserRecord = {
    id: createId("u"),
    name: input.name.trim(),
    email,
    password: await bcrypt.hash(input.password, 12),
    role: input.role ?? "sub_admin",
    createdAt: now,
    updatedAt: now,
  };

  users.push(user);
  await save(users);
  return user;
}

export async function matchPassword(user: UserRecord, password: string) {
  return bcrypt.compare(password, user.password);
}

/** Ensure admin + sub-admin accounts exist (from env or defaults). */
export async function ensureSeedUsers() {
  const seeds: Array<{
    name: string;
    email: string;
    password: string;
    role: UserRole;
  }> = [
    {
      name: "المدير",
      email: (process.env.ADMIN_EMAIL || "admin@wahba.local").toLowerCase(),
      password: process.env.ADMIN_PASSWORD || "Admin123!",
      role: "admin",
    },
    {
      name: "مشاهد",
      email: (
        process.env.SUBADMIN_EMAIL || "subadmin@wahba.local"
      ).toLowerCase(),
      password: process.env.SUBADMIN_PASSWORD || "Viewer123!",
      role: "sub_admin",
    },
  ];

  const users = await load();
  let changed = false;

  for (const seed of seeds) {
    const existing = users.find((u) => u.email === seed.email);
    if (existing) {
      if (existing.role !== seed.role) {
        existing.role = seed.role;
        existing.updatedAt = new Date().toISOString();
        changed = true;
      }
      continue;
    }

    users.push({
      id: createId("u"),
      name: seed.name,
      email: seed.email,
      password: await bcrypt.hash(seed.password, 12),
      role: seed.role,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    changed = true;
  }

  if (changed) await save(users);
}
