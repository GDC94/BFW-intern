/**
 * Single source of the nominee forms: the form, its validation and the admin
 * export all read these definitions, so a field cannot exist in one and not
 * the others.
 */

export type NomineeKind = "national" | "international";

export const NOMINEE_SLOTS = [1, 2, 3] as const;
export type NomineeSlot = (typeof NOMINEE_SLOTS)[number];

export type NomineeFieldName =
  | "galleryName"
  | "fullName"
  | "documentType"
  | "documentNumber"
  | "city"
  | "countryCity"
  | "address"
  | "email"
  | "phone"
  | "phoneWithCountryCode"
  | "language";

export type NomineeValues = Partial<Record<NomineeFieldName, string>>;

export type NomineeField = {
  name: NomineeFieldName;
  label: string;
  required: boolean;
  input: "text" | "email" | "tel" | "select";
  options?: readonly string[];
  autoComplete?: string;
};

export type NomineeKindConfig = {
  /** Spreadsheet "Tipo" cell. */
  label: string;
  /** Page title and breadcrumb label, e.g. "Nominados nacionales". */
  title: string;
  /** URL segment under `/tus-nominados`. */
  segment: "nacionales" | "internacionales";
  buyerSection: string;
  buyerFields: NomineeField[];
};

export const GALLERY_SECTION = "Datos de la galería";

export const GALLERY_FIELDS: NomineeField[] = [
  { name: "galleryName", label: "Nombre de la galería", required: true, input: "text", autoComplete: "organization" },
];

export const NOMINEE_KINDS: Record<NomineeKind, NomineeKindConfig> = {
  national: {
    label: "Nacional",
    title: "Nominados nacionales",
    segment: "nacionales",
    buyerSection: "Compradores nacionales en Colombia",
    buyerFields: [
      { name: "fullName", label: "Nombre completo del comprador", required: true, input: "text", autoComplete: "off" },
      {
        name: "documentType",
        label: "Tipo de documento",
        required: true,
        input: "select",
        options: ["Cédula de ciudadanía", "Cédula de extranjería", "Pasaporte", "Permiso por Protección Temporal"],
      },
      { name: "documentNumber", label: "Número de documento", required: true, input: "text", autoComplete: "off" },
      { name: "city", label: "Ciudad de residencia", required: true, input: "text", autoComplete: "off" },
      { name: "address", label: "Dirección de residencia", required: true, input: "text", autoComplete: "off" },
      { name: "email", label: "Correo electrónico", required: true, input: "email", autoComplete: "off" },
      { name: "phone", label: "Número de celular", required: true, input: "tel", autoComplete: "off" },
    ],
  },
  international: {
    label: "Internacional",
    title: "Nominados internacionales",
    segment: "internacionales",
    buyerSection: "Compradores internacionales",
    buyerFields: [
      { name: "fullName", label: "Nombre completo del comprador", required: true, input: "text", autoComplete: "off" },
      {
        name: "documentType",
        label: "Tipo de documento",
        required: false,
        input: "select",
        options: ["Pasaporte", "Documento nacional de identidad", "Otro"],
      },
      { name: "documentNumber", label: "Número de documento", required: false, input: "text", autoComplete: "off" },
      { name: "countryCity", label: "País y ciudad de residencia", required: true, input: "text", autoComplete: "off" },
      { name: "address", label: "Dirección de residencia", required: false, input: "text", autoComplete: "off" },
      { name: "email", label: "Correo electrónico", required: true, input: "email", autoComplete: "off" },
      {
        name: "phoneWithCountryCode",
        label: "Número de celular con código del país",
        required: true,
        input: "tel",
        autoComplete: "off",
      },
      {
        name: "language",
        label: "Idioma preferido para la comunicación",
        required: true,
        input: "select",
        options: ["Español", "Inglés"],
      },
    ],
  },
};

/** Gallery fields followed by the buyer fields of `kind`, in form order. */
export function nomineeFields(kind: NomineeKind): NomineeField[] {
  return [...GALLERY_FIELDS, ...NOMINEE_KINDS[kind].buyerFields];
}

/** "1" → 1; anything that is not a slot → null. */
export function parseSlot(value: string): NomineeSlot | null {
  return NOMINEE_SLOTS.find((slot) => String(slot) === value) ?? null;
}

export function slotLabel(slot: NomineeSlot): string {
  return `Invitado ${slot}`;
}

export function nomineesPath(kind: NomineeKind, slot?: NomineeSlot): string {
  const base = `/tus-nominados/${NOMINEE_KINDS[kind].segment}`;
  return slot === undefined ? base : `${base}/${slot}`;
}
