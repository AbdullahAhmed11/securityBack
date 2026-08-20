export type DocumentType =
  | "محضر"
  | "مذكرة"
  | "جواب"
  | "فاكس"
  | "تعليمات"
  | "قرار"
  | "أخرى";

export const DOCUMENT_TYPES: DocumentType[] = [
  "محضر",
  "مذكرة",
  "جواب",
  "فاكس",
  "تعليمات",
  "قرار",
  "أخرى",
];

export interface ArchiveDocument {
  id: string;
  serialNumber: string;
  date: string;
  type: DocumentType;
  fromEntity: string;
  toEntity: string;
  subject: string;
  personId: string | null;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export type ArchiveInput = Omit<
  ArchiveDocument,
  "id" | "serialNumber" | "createdAt" | "updatedAt"
>;

export type ArchiveDTO = Omit<ArchiveDocument, "createdAt" | "updatedAt">;

export const ARCHIVE_FIELDS = [
  "date",
  "type",
  "fromEntity",
  "toEntity",
  "subject",
  "personId",
  "notes",
] as const;

export function toArchiveDTO(doc: ArchiveDocument): ArchiveDTO {
  return {
    id: doc.id,
    serialNumber: doc.serialNumber,
    date: doc.date,
    type: doc.type,
    fromEntity: doc.fromEntity,
    toEntity: doc.toEntity,
    subject: doc.subject,
    personId: doc.personId,
    notes: doc.notes,
  };
}

export function pickArchiveFields(
  body: Record<string, unknown>,
  { partial = false }: { partial?: boolean } = {}
) {
  const data: Partial<ArchiveInput> = {};

  for (const key of ARCHIVE_FIELDS) {
    if (body[key] !== undefined) {
      data[key] = body[key] as never;
    }
  }

  if (data.personId === "") {
    data.personId = null;
  }

  if (!partial) {
    if (!data.subject || !data.date) {
      return {
        error: "موضوع المستند والتاريخ مطلوبان" as const,
        data: null,
      };
    }
  }

  return { error: null, data };
}

export function nextSerial(documents: ArchiveDocument[]) {
  const year = new Date().getFullYear();
  const nums = documents
    .map((d) => {
      const m = d.serialNumber.match(/ARC-(\d{4})-(\d+)/);
      return m && Number(m[1]) === year ? Number(m[2]) : 0;
    })
    .filter(Boolean);
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return `ARC-${year}-${String(next).padStart(4, "0")}`;
}
