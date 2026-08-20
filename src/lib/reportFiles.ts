import { promises as fs } from "fs";
import path from "path";
import { createId, readJsonFile, writeJsonFile } from "@/lib/store";
import { publicApiPath } from "@/lib/publicUrl";

const META_FILE = "report-files.json";
const UPLOADS_DIR = path.join(process.cwd(), "uploads", "reports");

export type ReportFileKind = "image" | "document";

export interface ReportFileRecord {
  id: string;
  originalName: string;
  storedName: string;
  mimeType: string;
  size: number;
  kind: ReportFileKind;
  reportType: string;
  notes: string;
  createdAt: string;
}

export type ReportFileDTO = Omit<ReportFileRecord, "storedName"> & {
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

const MAX_BYTES = 10 * 1024 * 1024; // 10MB

async function ensureUploadsDir() {
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

async function load(): Promise<ReportFileRecord[]> {
  return readJsonFile<ReportFileRecord[]>(META_FILE, []);
}

async function save(files: ReportFileRecord[]) {
  await writeJsonFile(META_FILE, files);
}

export function toReportFileDTO(file: ReportFileRecord): ReportFileDTO {
  return {
    id: file.id,
    originalName: file.originalName,
    mimeType: file.mimeType,
    size: file.size,
    kind: file.kind,
    reportType: file.reportType,
    notes: file.notes,
    createdAt: file.createdAt,
    url: publicApiPath(`/api/reports/files/${file.id}/file`),
  };
}

function kindFromMime(mime: string): ReportFileKind {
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

export async function listReportFiles(reportType?: string) {
  const files = await load();
  const filtered = reportType
    ? files.filter((f) => f.reportType === reportType)
    : files;
  return [...filtered].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function getReportFileById(id: string) {
  const files = await load();
  return files.find((f) => f.id === id) ?? null;
}

export function getStoredFilePath(file: ReportFileRecord) {
  return path.join(UPLOADS_DIR, file.storedName);
}

export async function saveReportUpload(input: {
  file: File;
  reportType?: string;
  notes?: string;
}) {
  const mime = input.file.type || "application/octet-stream";
  if (!ALLOWED_MIME.has(mime)) {
    throw new Error("نوع الملف غير مسموح — صور أو مستندات فقط");
  }
  if (input.file.size > MAX_BYTES) {
    throw new Error("حجم الملف أكبر من 10 ميجابايت");
  }

  await ensureUploadsDir();

  const id = createId("rf");
  const ext = safeExtension(input.file.name, mime);
  const storedName = `${id}${ext}`;
  const buffer = Buffer.from(await input.file.arrayBuffer());
  await fs.writeFile(path.join(UPLOADS_DIR, storedName), buffer);

  const record: ReportFileRecord = {
    id,
    originalName: input.file.name,
    storedName,
    mimeType: mime,
    size: input.file.size,
    kind: kindFromMime(mime),
    reportType: input.reportType || "general",
    notes: input.notes?.trim() || "",
    createdAt: new Date().toISOString(),
  };

  const files = await load();
  files.push(record);
  await save(files);
  return record;
}

export async function deleteReportFile(id: string) {
  const files = await load();
  const index = files.findIndex((f) => f.id === id);
  if (index === -1) return false;

  const [removed] = files.splice(index, 1);
  await save(files);

  try {
    await fs.unlink(path.join(UPLOADS_DIR, removed.storedName));
  } catch {
    /* file may already be missing */
  }

  return true;
}
