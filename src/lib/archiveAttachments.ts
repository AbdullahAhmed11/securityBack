import { promises as fs } from "fs";
import path from "path";
import { createId, readJsonFile, writeJsonFile } from "@/lib/store";
import { getArchiveById } from "@/lib/archiveRepo";
import { publicApiPath } from "@/lib/publicUrl";

const META_FILE = "archive-attachments.json";
const UPLOADS_DIR = path.join(process.cwd(), "uploads", "archive");

export type AttachmentKind = "image" | "document";

export interface ArchiveAttachmentRecord {
  id: string;
  documentId: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
  kind: AttachmentKind;
  notes: string;
  createdAt: string;
}

export type ArchiveAttachmentDTO = Omit<ArchiveAttachmentRecord, "storedName"> & {
  url: string;
};

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/jpg",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
]);

const MAX_BYTES = 10 * 1024 * 1024;

async function ensureUploadsDir() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

async function load(): Promise<ArchiveAttachmentRecord[]> {
  return readJsonFile<ArchiveAttachmentRecord[]>(META_FILE, []);
}

async function save(files: ArchiveAttachmentRecord[]) {
  await writeJsonFile(META_FILE, files);
}

export function toArchiveAttachmentDTO(
  file: ArchiveAttachmentRecord
): ArchiveAttachmentDTO {
  return {
    id: file.id,
    documentId: file.documentId,
    originalName: file.originalName,
    mimeType: file.mimeType,
    size: file.size,
    kind: file.kind,
    notes: file.notes,
    createdAt: file.createdAt,
    url: publicApiPath(`/api/archive/attachments/${file.id}/file`),
  };
}

function kindFromMime(mime: string): AttachmentKind {
  return mime.startsWith("image/") ? "image" : "document";
}

function safeExtension(name: string, mime: string) {
  const fromName = path.extname(name).toLowerCase();
  if (fromName && fromName.length <= 10) return fromName;
  const map: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/jpg": ".jpg",
    "image/png": ".png",
    "image/gif": ".gif",
    "image/webp": ".webp",
    "application/pdf": ".pdf",
    "text/plain": ".txt",
  };
  return map[mime] || "";
}

export async function listArchiveAttachments(documentId?: string) {
  const files = await load();
  const filtered = documentId
    ? files.filter((f) => f.documentId === documentId)
    : files;
  return [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getArchiveAttachmentById(id: string) {
  const files = await load();
  return files.find((f) => f.id === id) ?? null;
}

export function getArchiveAttachmentPath(file: ArchiveAttachmentRecord) {
  return path.join(UPLOADS_DIR, file.storedName);
}

export async function saveArchiveAttachment(input: {
  file: File;
  documentId: string;
  notes?: string;
}) {
  const doc = await getArchiveById(input.documentId);
  if (!doc) {
    throw new Error("المستند غير موجود");
  }

  const mime = input.file.type || "application/octet-stream";
  if (!ALLOWED_MIME.has(mime)) {
    throw new Error("نوع الملف غير مسموح — صور أو مستندات فقط");
  }
  if (input.file.size > MAX_BYTES) {
    throw new Error("حجم الملف أكبر من 10 ميجابايت");
  }

  await ensureUploadsDir();

  const id = createId("att");
  const ext = safeExtension(input.file.name, mime);
  const storedName = `${id}${ext}`;
  const buffer = Buffer.from(await input.file.arrayBuffer());
  await fs.writeFile(path.join(UPLOADS_DIR, storedName), buffer);

  const record: ArchiveAttachmentRecord = {
    id,
    documentId: input.documentId,
    originalName: input.file.name,
    storedName,
    mimeType: mime,
    size: input.file.size,
    kind: kindFromMime(mime),
    notes: input.notes?.trim() || "",
    createdAt: new Date().toISOString(),
  };

  const files = await load();
  files.push(record);
  await save(files);
  return record;
}

export async function deleteArchiveAttachment(id: string) {
  const files = await load();
  const index = files.findIndex((f) => f.id === id);
  if (index === -1) return false;

  const [removed] = files.splice(index, 1);
  await save(files);

  try {
    await fs.unlink(path.join(UPLOADS_DIR, removed.storedName));
  } catch {
    /* ignore */
  }

  return true;
}

export async function deleteAttachmentsForDocument(documentId: string) {
  const files = await load();
  const keep: ArchiveAttachmentRecord[] = [];
  const remove: ArchiveAttachmentRecord[] = [];

  for (const file of files) {
    if (file.documentId === documentId) remove.push(file);
    else keep.push(file);
  }

  if (remove.length === 0) return 0;

  await save(keep);
  await ensureUploadsDir();

  for (const file of remove) {
    try {
      await fs.unlink(path.join(UPLOADS_DIR, file.storedName));
    } catch {
      /* ignore */
    }
  }

  return remove.length;
}
