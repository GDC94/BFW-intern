import {
  isKnownScope,
  isSameScope,
  MULTI_FIELD_NAMES,
  type MultiFieldName,
  REGISTRATION_CATEGORIES,
  REGISTRATION_FIELD_NAMES,
  REGISTRATION_KINDS,
  REGISTRATION_SCOPES,
  type RegistrationField,
  type RegistrationFieldName,
  type RegistrationScope,
  type RegistrationValue,
  type RegistrationValues,
  registrationFields,
  type SelectField,
  type TextFieldName,
} from "@/lib/inscriptions/fields";
import { toNameCase } from "@/lib/profile/names";
import { readLocal, writeLocal } from "@/lib/storage/local";

export type Registration = RegistrationScope & {
  /** Generated on the first save; the per-registration URL segment. */
  id: string;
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

function findField(scope: RegistrationScope, name: RegistrationFieldName): RegistrationField | undefined {
  return registrationFields(scope).find((field) => field.name === name);
}

/** The message a field shows for `value`, or null when it is valid (or not part of that form). */
export function fieldError(scope: RegistrationScope, name: RegistrationFieldName, value: RegistrationValue): string | null {
  const field = findField(scope, name);
  if (!field) return null;
  if (field.input === "multiselect") {
    const chosen = Array.isArray(value) ? value : [];
    if (chosen.length === 0) return field.required ? REQUIRED_MESSAGE : null;
    return chosen.every((option) => field.options.includes(option)) ? null : REQUIRED_MESSAGE;
  }
  const trimmed = (typeof value === "string" ? value : "").trim();
  if (!trimmed) return field.required ? REQUIRED_MESSAGE : null;
  if (field.input === "email" && !EMAIL_PATTERN.test(trimmed)) return EMAIL_MESSAGE;
  if (field.input === "select" && !field.options.includes(trimmed)) return REQUIRED_MESSAGE;
  return null;
}

export function isRegistrationComplete(scope: RegistrationScope, values: RegistrationValues): boolean {
  return registrationFields(scope).every((field) => fieldError(scope, field.name, values[field.name]) === null);
}

/** A field's value as one spreadsheet or card text: multiple choices joined with ", ". */
export function displayValue(values: RegistrationValues, name: RegistrationFieldName): string {
  const value: RegistrationValue = values[name];
  return Array.isArray(value) ? value.join(", ") : ((value as string | undefined) ?? "");
}

const FIELD_NAMES = new Set<string>(REGISTRATION_FIELD_NAMES);
const MULTI_NAMES = new Set<string>(MULTI_FIELD_NAMES);
/** Field keys of earlier releases, read under their current name. */
const LEGACY_FIELD_NAMES: Record<string, RegistrationFieldName> = { galleryName: "accountName" };

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

/** Reads stored values, keeping only current field names with a value of their type (string list for multiple choices). */
function readValues(raw: object): RegistrationValues {
  const values: Record<string, string | string[]> = {};
  for (const [key, value] of Object.entries(raw)) {
    const name = FIELD_NAMES.has(key) ? key : LEGACY_FIELD_NAMES[key];
    if (name === undefined || (name !== key && name in raw)) continue;
    if (MULTI_NAMES.has(name) ? isStringList(value) : typeof value === "string") values[name] = value as string | string[];
  }
  return values as RegistrationValues;
}

/**
 * One stored record, or null when it is malformed or belongs to a list that no
 * longer exists (e.g. the tentative "guest" category of an earlier release).
 */
function readRegistration(value: unknown): Registration | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  const scope = { category: v.category, kind: v.kind ?? undefined };
  if (
    typeof v.id !== "string" ||
    v.id.length === 0 ||
    !isKnownScope(scope) ||
    typeof v.values !== "object" ||
    v.values === null ||
    typeof v.createdAt !== "string" ||
    typeof v.updatedAt !== "string"
  ) {
    return null;
  }
  return {
    id: v.id,
    ...scopeOf(scope),
    values: readValues(v.values),
    createdAt: v.createdAt,
    updatedAt: v.updatedAt,
  };
}

/** `scope` without an `undefined` kind key, so stored records stay minimal. */
function scopeOf(scope: RegistrationScope): RegistrationScope {
  return scope.kind === undefined ? { category: scope.category } : { category: scope.category, kind: scope.kind };
}

function newId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Every registration saved from this browser, in save order. Records that cannot be read are skipped. */
export function readRegistrations(): Registration[] {
  return readLocal<unknown[]>(REGISTRATIONS_KEY, [], Array.isArray).flatMap((value) => readRegistration(value) ?? []);
}

/** The registrations of one list, oldest first. */
export function listRegistrations(scope: RegistrationScope): Registration[] {
  return readRegistrations()
    .filter((r) => isSameScope(r, scope))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/** The registration `id` of that list, or null when it does not exist there. */
export function getRegistration(scope: RegistrationScope, id: string): Registration | null {
  return readRegistrations().find((r) => r.id === id && isSameScope(r, scope)) ?? null;
}

function quotaFields(scope: RegistrationScope): (SelectField & { quotas: Readonly<Record<string, number>> })[] {
  return registrationFields(scope).filter(
    (field): field is SelectField & { quotas: Readonly<Record<string, number>> } =>
      field.input === "select" && field.quotas !== undefined,
  );
}

/**
 * Options of each quota field of `scope` that no other registration may pick:
 * the quota is used by the list's registrations other than `id` (so an edited
 * registration keeps its own slot).
 */
export function fullOptions(
  scope: RegistrationScope,
  id?: string,
  registrations: Registration[] = listRegistrations(scope),
): Partial<Record<TextFieldName, string[]>> {
  const others = registrations.filter((r) => r.id !== id);
  const full: Partial<Record<TextFieldName, string[]>> = {};
  for (const field of quotaFields(scope)) {
    full[field.name] = field.options.filter((option) => {
      const quota = field.quotas[option];
      return quota !== undefined && others.filter((r) => r.values[field.name] === option).length >= quota;
    });
  }
  return full;
}

/** Why `values` does not fit in the list's quotas (e.g. "Ya completaste los cupos de Diseñador (3)"), or null. */
export function quotaError(scope: RegistrationScope, values: RegistrationValues, id?: string): string | null {
  const full = fullOptions(scope, id);
  for (const field of quotaFields(scope)) {
    const chosen = values[field.name]?.trim();
    if (chosen && full[field.name]?.includes(chosen)) {
      return `Ya completaste los cupos de ${chosen} (${field.quotas[chosen]})`;
    }
  }
  return null;
}

/** True when a quota field of the list has every option full, so no new registration fits. */
export function isScopeFull(scope: RegistrationScope, registrations: Registration[] = listRegistrations(scope)): boolean {
  const full = fullOptions(scope, undefined, registrations);
  return quotaFields(scope).some((field) => field.options.every((option) => full[field.name]?.includes(option)));
}

/** Explains a full list, e.g. "Ya completaste todos los cupos: Diseñador (3) y Servicios (2).". */
export function scopeFullMessage(scope: RegistrationScope): string {
  const quotas = quotaFields(scope).flatMap((field) =>
    field.options.map((option) => `${option} (${field.quotas[option]})`),
  );
  const list = quotas.length > 1 ? `${quotas.slice(0, -1).join(", ")} y ${quotas.at(-1)}` : (quotas[0] ?? "");
  return `Ya completaste todos los cupos: ${list}.`;
}

/** The form's own fields of `input`: text trimmed, multiple choices deduplicated in option order. */
function formValues(scope: RegistrationScope, input: RegistrationValues): RegistrationValues {
  const values: Record<string, string | string[]> = {};
  for (const field of registrationFields(scope)) {
    if (field.input === "multiselect") {
      const chosen = input[field.name as MultiFieldName] ?? [];
      values[field.name] = field.options.filter((option) => chosen.includes(option));
    } else {
      values[field.name] = (input[field.name as TextFieldName] ?? "").trim();
    }
  }
  return values as RegistrationValues;
}

/**
 * Creates a registration (no `id`) or updates the one with `id`. Keeps only the
 * form's own fields, trimmed, and the first `createdAt`. Returns the saved
 * registration, or null when the scope is unknown, a field is invalid, a quota
 * is full, `id` belongs to another list, or storage rejected the write.
 */
export function saveRegistration(scope: RegistrationScope, input: RegistrationValues, id?: string): Registration | null {
  if (!isKnownScope(scope) || !isRegistrationComplete(scope, input)) return null;
  const values = formValues(scope, input);
  if (quotaError(scope, values, id) !== null) return null;

  const all = readRegistrations();
  const previous = id === undefined ? undefined : all.find((r) => r.id === id);
  if (previous && !isSameScope(previous, scope)) return null;

  const now = new Date().toISOString();
  const next: Registration = {
    id: previous?.id ?? id ?? newId(),
    ...scopeOf(scope),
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

/** Account name of the most recently saved registration that has one, to prefill a new buyer. */
export function suggestedAccountName(): string {
  const latest = [...readRegistrations()]
    .filter((r) => r.values.accountName)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
  return latest?.values.accountName ?? "";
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

/** One column per field used by any form, in `REGISTRATION_FIELD_NAMES` order, headed by its first form label. */
function exportColumns(): { name: RegistrationFieldName; label: string }[] {
  const fields = REGISTRATION_SCOPES.flatMap(registrationFields);
  return REGISTRATION_FIELD_NAMES.flatMap((name) => {
    const field = fields.find((f) => f.name === name);
    return field ? [{ name, label: field.exportLabel ?? field.label }] : [];
  });
}

const scopeOrder = (r: Registration) => REGISTRATION_SCOPES.findIndex((scope) => isSameScope(scope, r));

/** Header plus one row per registration (in `REGISTRATION_SCOPES` order, oldest first), ready for `buildXlsx`. */
export function registrationRows(registrations: Registration[]): string[][] {
  const columns = exportColumns();
  const sorted = [...registrations].sort((a, b) => scopeOrder(a) - scopeOrder(b) || a.createdAt.localeCompare(b.createdAt));
  return [
    ["Categoría", "Tipo", ...columns.map((c) => c.label), "Fecha de inscripción"],
    ...sorted.map((r) => [
      REGISTRATION_CATEGORIES[r.category].label,
      r.kind === undefined ? "" : REGISTRATION_KINDS[r.kind].label,
      ...columns.map((c) => displayValue(r.values, c.name)),
      formatTimestamp(r.createdAt),
    ]),
  ];
}
