import {
  GALLERY_FIELDS,
  NOMINEE_KINDS,
  NOMINEE_SLOTS,
  type NomineeField,
  type NomineeFieldName,
  type NomineeKind,
  type NomineeSlot,
  type NomineeValues,
  nomineeFields,
  slotLabel,
} from "@/lib/nominees/fields";
import { readLocal, writeLocal } from "@/lib/storage/local";

export type Nominee = {
  kind: NomineeKind;
  slot: NomineeSlot;
  values: NomineeValues;
  /** ISO timestamp of the first registration of this slot. */
  createdAt: string;
  /** ISO timestamp of the last save. */
  updatedAt: string;
};

export const NOMINEES_KEY = "artbo:nominees:v1";

export const REQUIRED_MESSAGE = "Completa este campo";
export const EMAIL_MESSAGE = "Ingresa un correo válido";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Same filter as the profile Teléfono field: digits and phone punctuation only. */
export function sanitizePhone(value: string): string {
  return value.replace(/[^\d\s()+\-.]/g, "");
}

function findField(kind: NomineeKind, name: NomineeFieldName): NomineeField | undefined {
  return nomineeFields(kind).find((field) => field.name === name);
}

/** The message a field shows for `value`, or null when it is valid. */
export function fieldError(kind: NomineeKind, name: NomineeFieldName, value: string | undefined): string | null {
  const field = findField(kind, name);
  if (!field) return null;
  const trimmed = (value ?? "").trim();
  if (!trimmed) return field.required ? REQUIRED_MESSAGE : null;
  if (field.input === "email" && !EMAIL_PATTERN.test(trimmed)) return EMAIL_MESSAGE;
  if (field.input === "select" && field.options && !field.options.includes(trimmed)) return REQUIRED_MESSAGE;
  return null;
}

export function isNomineeComplete(kind: NomineeKind, values: NomineeValues): boolean {
  return nomineeFields(kind).every((field) => fieldError(kind, field.name, values[field.name]) === null);
}

function isNominee(value: unknown): value is Nominee {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    (v.kind === "national" || v.kind === "international") &&
    NOMINEE_SLOTS.includes(v.slot as NomineeSlot) &&
    typeof v.values === "object" &&
    v.values !== null &&
    Object.values(v.values).every((field) => typeof field === "string") &&
    typeof v.createdAt === "string" &&
    typeof v.updatedAt === "string"
  );
}

function isNomineeList(value: unknown): value is Nominee[] {
  return Array.isArray(value) && value.every(isNominee);
}

/** Every nominee registered from this browser. */
export function readNominees(): Nominee[] {
  return readLocal(NOMINEES_KEY, [], isNomineeList);
}

export function getNominee(kind: NomineeKind, slot: NomineeSlot): Nominee | null {
  return readNominees().find((n) => n.kind === kind && n.slot === slot) ?? null;
}

/**
 * Registers or updates the nominee of `kind` + `slot` (one per slot, never
 * duplicated). Keeps only the kind's own fields, trimmed. Returns false when a
 * field is invalid or storage rejected the write.
 */
export function saveNominee(kind: NomineeKind, slot: NomineeSlot, input: NomineeValues): boolean {
  if (!isNomineeComplete(kind, input)) return false;
  const values: NomineeValues = {};
  for (const field of nomineeFields(kind)) values[field.name] = (input[field.name] ?? "").trim();

  const now = new Date().toISOString();
  const all = readNominees();
  const previous = all.find((n) => n.kind === kind && n.slot === slot);
  const next: Nominee = { kind, slot, values, createdAt: previous?.createdAt ?? now, updatedAt: now };
  return writeLocal(NOMINEES_KEY, [...all.filter((n) => n !== previous), next]);
}

/** Gallery name of the most recently saved nominee, to prefill a new slot. */
/** Frees a slot. Returns false when storage rejected the write. */
export function deleteNominee(kind: NomineeKind, slot: NomineeSlot): boolean {
  return writeLocal(
    NOMINEES_KEY,
    readNominees().filter((n) => !(n.kind === kind && n.slot === slot)),
  );
}

export function suggestedGalleryName(): string {
  const latest = [...readNominees()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  return latest?.values.galleryName ?? "";
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Local "YYYY-MM-DD HH:mm", readable in a spreadsheet cell. */
function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** One column per distinct field, in form order: gallery, then national, then international-only fields. */
function exportColumns(): NomineeField[] {
  const columns: NomineeField[] = [...GALLERY_FIELDS];
  const national = NOMINEE_KINDS.national.buyerFields;
  const international = NOMINEE_KINDS.international.buyerFields;
  // Interleave so that matching fields line up: national order, each followed by
  // the international-only field that sits at the same position.
  const seen = new Set<NomineeFieldName>(columns.map((c) => c.name));
  const maxLength = Math.max(national.length, international.length);
  for (let i = 0; i < maxLength; i++) {
    for (const field of [national[i], international[i]]) {
      if (field && !seen.has(field.name)) {
        seen.add(field.name);
        columns.push(field);
      }
    }
  }
  return columns;
}

const KIND_ORDER: Record<NomineeKind, number> = { national: 0, international: 1 };

/** Header plus one row per nominee (nationals first, then by slot), ready for `buildXlsx`. */
export function nomineeRows(nominees: Nominee[]): string[][] {
  const columns = exportColumns();
  const sorted = [...nominees].sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.slot - b.slot);
  return [
    ["Tipo", "Invitado", ...columns.map((c) => c.label), "Fecha de inscripción"],
    ...sorted.map((n) => [
      NOMINEE_KINDS[n.kind].label,
      slotLabel(n.slot),
      ...columns.map((c) => n.values[c.name] ?? ""),
      formatTimestamp(n.createdAt),
    ]),
  ];
}
