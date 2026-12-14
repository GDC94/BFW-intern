import {
  GALLERY_FIELDS,
  REGISTRATION_CATEGORIES,
  REGISTRATION_KINDS,
  type RegistrationCategory,
  type RegistrationField,
  type RegistrationFieldName,
  type RegistrationKind,
  type RegistrationValues,
  registrationFields,
} from "@/lib/inscriptions/fields";
import { toNameCase } from "@/lib/profile/names";
import { readLocal, writeLocal } from "@/lib/storage/local";

export type Registration = {
  /** Generated on the first save; the per-registration URL segment. */
  id: string;
  category: RegistrationCategory;
  kind: RegistrationKind;
  values: RegistrationValues;
  /** ISO timestamp of the first save. */
  createdAt: string;
  /** ISO timestamp of the last save. */
  updatedAt: string;
};

export const REGISTRATIONS_KEY = "bfw:registrations:v1";

export const REQUIRED_MESSAGE = "Completa este campo";
export const EMAIL_MESSAGE = "Ingresa un correo válido";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Same filter as the profile Teléfono field: digits and phone punctuation only. */
export function sanitizePhone(value: string): string {
  return value.replace(/[^\d\s()+\-.]/g, "");
}

function findField(
  category: RegistrationCategory,
  kind: RegistrationKind,
  name: RegistrationFieldName,
): RegistrationField | undefined {
  return registrationFields(category, kind).find((field) => field.name === name);
}

/** The message a field shows for `value`, or null when it is valid (or not part of that form). */
export function fieldError(
  category: RegistrationCategory,
  kind: RegistrationKind,
  name: RegistrationFieldName,
  value: string | undefined,
): string | null {
  const field = findField(category, kind, name);
  if (!field) return null;
  const trimmed = (value ?? "").trim();
  if (!trimmed) return field.required ? REQUIRED_MESSAGE : null;
  if (field.input === "email" && !EMAIL_PATTERN.test(trimmed)) return EMAIL_MESSAGE;
  if (field.input === "select" && field.options && !field.options.includes(trimmed)) return REQUIRED_MESSAGE;
  return null;
}

export function isRegistrationComplete(
  category: RegistrationCategory,
  kind: RegistrationKind,
  values: RegistrationValues,
): boolean {
  return registrationFields(category, kind).every(
    (field) => fieldError(category, kind, field.name, values[field.name]) === null,
  );
}

function isRegistration(value: unknown): value is Registration {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return (
    typeof v.id === "string" &&
    v.id.length > 0 &&
    (v.category === "buyer" || v.category === "guest") &&
    (v.kind === "national" || v.kind === "international") &&
    typeof v.values === "object" &&
    v.values !== null &&
    Object.values(v.values).every((field) => typeof field === "string") &&
    typeof v.createdAt === "string" &&
    typeof v.updatedAt === "string"
  );
}

function isRegistrationList(value: unknown): value is Registration[] {
  return Array.isArray(value) && value.every(isRegistration);
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Every registration saved from this browser, in save order. */
export function readRegistrations(): Registration[] {
  return readLocal(REGISTRATIONS_KEY, [], isRegistrationList);
}

/** The registrations of one list, oldest first. */
export function listRegistrations(category: RegistrationCategory, kind: RegistrationKind): Registration[] {
  return readRegistrations()
    .filter((r) => r.category === category && r.kind === kind)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** The registration `id` of that list, or null when it does not exist there. */
export function getRegistration(category: RegistrationCategory, kind: RegistrationKind, id: string): Registration | null {
  return readRegistrations().find((r) => r.id === id && r.category === category && r.kind === kind) ?? null;
}

/**
 * Creates a registration (no `id`) or updates the one with `id`. Keeps only the
 * form's own fields, trimmed, and the first `createdAt`. Returns the saved
 * registration, or null when a field is invalid, `id` belongs to another list,
 * or storage rejected the write.
 */
export function saveRegistration(
  category: RegistrationCategory,
  kind: RegistrationKind,
  input: RegistrationValues,
  id?: string,
): Registration | null {
  if (!isRegistrationComplete(category, kind, input)) return null;
  const values: RegistrationValues = {};
  for (const field of registrationFields(category, kind)) values[field.name] = (input[field.name] ?? "").trim();

  const all = readRegistrations();
  const previous = id === undefined ? undefined : all.find((r) => r.id === id);
  if (previous && (previous.category !== category || previous.kind !== kind)) return null;

  const now = new Date().toISOString();
  const next: Registration = {
    id: previous?.id ?? id ?? newId(),
    category,
    kind,
    values,
    createdAt: previous?.createdAt ?? now,
    updatedAt: now,
  };
  const saved = previous ? all.map((r) => (r === previous ? next : r)) : [...all, next];
  return writeLocal(REGISTRATIONS_KEY, saved) ? next : null;
}

/** Removes a registration. Returns false when storage rejected the write. */
export function deleteRegistration(id: string): boolean {
  return writeLocal(
    REGISTRATIONS_KEY,
    readRegistrations().filter((r) => r.id !== id),
  );
}

/** Gallery name of the most recently saved registration, to prefill a new one. */
export function suggestedGalleryName(): string {
  const latest = [...readRegistrations()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  return latest?.values.galleryName ?? "";
}

/** Card and form title: the registrant's name, else "Inscripción N" (`position` is 1-based within its list). */
export function registrationTitle(registration: Registration, position: number): string {
  const name = toNameCase(registration.values.fullName ?? "");
  return name || `Inscripción ${position}`;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Local "YYYY-MM-DD HH:mm", readable in a spreadsheet cell. */
function formatTimestamp(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** One column per distinct form field, in form order: gallery, then national, then international-only fields. */
function exportColumns(): RegistrationField[] {
  const columns: RegistrationField[] = [...GALLERY_FIELDS];
  const national = REGISTRATION_KINDS.national.buyerFields;
  const international = REGISTRATION_KINDS.international.buyerFields;
  // Interleave so that matching fields line up: national order, each followed by
  // the international-only field that sits at the same position.
  const seen = new Set<RegistrationFieldName>(columns.map((c) => c.name));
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

const CATEGORY_ORDER: Record<RegistrationCategory, number> = { buyer: 0, guest: 1 };
const KIND_ORDER: Record<RegistrationKind, number> = { national: 0, international: 1 };

/** Header plus one row per registration (buyers, then guests; nationals first; oldest first), ready for `buildXlsx`. */
export function registrationRows(registrations: Registration[]): string[][] {
  const columns = exportColumns();
  const sorted = [...registrations].sort(
    (a, b) =>
      CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category] ||
      KIND_ORDER[a.kind] - KIND_ORDER[b.kind] ||
      a.createdAt.localeCompare(b.createdAt),
  );
  return [
    ["Categoría", "Tipo", "Tipo de invitado", ...columns.map((c) => c.label), "Fecha de inscripción"],
    ...sorted.map((r) => [
      REGISTRATION_CATEGORIES[r.category].label,
      REGISTRATION_KINDS[r.kind].label,
      r.values.guestType ?? "",
      ...columns.map((c) => r.values[c.name] ?? ""),
      formatTimestamp(r.createdAt),
    ]),
  ];
}
