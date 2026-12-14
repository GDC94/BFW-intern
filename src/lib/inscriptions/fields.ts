/**
 * Single source of the registration forms: the form, its validation, the
 * routes and the admin export all read these definitions, so a field cannot
 * exist in one and not the others.
 *
 * The buyer/gallery fields are placeholders carried over from the previous
 * event until the BFW forms are confirmed.
 */

export type RegistrationCategory = "buyer" | "guest";
export type RegistrationKind = "national" | "international";

export const REGISTRATION_CATEGORIES_ORDER: readonly RegistrationCategory[] = ["buyer", "guest"];
export const REGISTRATION_KINDS_ORDER: readonly RegistrationKind[] = ["national", "international"];

export type RegistrationFieldName =
  | "guestType"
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

export type RegistrationValues = Partial<Record<RegistrationFieldName, string>>;

export type RegistrationField = {
  name: RegistrationFieldName;
  label: string;
  required: boolean;
  input: "text" | "email" | "tel" | "select";
  options?: readonly string[];
  autoComplete?: string;
};

export type RegistrationCategoryConfig = {
  /** Spreadsheet "Categoría" cell. */
  label: string;
  /** Page title and breadcrumb label, e.g. "Compradores". */
  title: string;
  /** Lower-case noun used in buttons and toasts, e.g. "comprador". */
  noun: string;
  /** URL segment under `/inscripciones`. */
  segment: "compradores" | "invitados";
  /** Short text on the kind choice page. */
  description: string;
};

export type RegistrationKindConfig = {
  /** Spreadsheet "Tipo" cell and choice card title. */
  label: string;
  /** Plural suffix of the list title, e.g. "nacionales" in "Compradores nacionales". */
  plural: string;
  /** URL segment under `/inscripciones/{category}`. */
  segment: "nacionales" | "internacionales";
  /** Short text on the choice card. */
  description: string;
  buyerSection: string;
  buyerFields: RegistrationField[];
};

/** Tentative guest types, pending confirmation. */
export const GUEST_TYPES = ["Speaker", "Influencer", "Medios", "Otro"] as const;

export const GUEST_SECTION = "Datos del invitado";

export const GUEST_FIELDS: RegistrationField[] = [
  { name: "guestType", label: "Tipo de invitado", required: true, input: "select", options: GUEST_TYPES },
];

export const GALLERY_SECTION = "Datos de la galería";

export const GALLERY_FIELDS: RegistrationField[] = [
  { name: "galleryName", label: "Nombre de la galería", required: true, input: "text", autoComplete: "organization" },
];

export const REGISTRATION_CATEGORIES: Record<RegistrationCategory, RegistrationCategoryConfig> = {
  buyer: {
    label: "Comprador",
    title: "Compradores",
    noun: "comprador",
    segment: "compradores",
    description: "Elige si vas a inscribir compradores nacionales o internacionales.",
  },
  guest: {
    label: "Invitado",
    title: "Invitados",
    noun: "invitado",
    segment: "invitados",
    description: "Elige si vas a inscribir invitados nacionales o internacionales.",
  },
};

export const REGISTRATION_KINDS: Record<RegistrationKind, RegistrationKindConfig> = {
  national: {
    label: "Nacional",
    plural: "nacionales",
    segment: "nacionales",
    description: "Personas con residencia en Colombia.",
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
    plural: "internacionales",
    segment: "internacionales",
    description: "Personas con residencia fuera de Colombia.",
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

/** Every field of the `category` + `kind` form, in form order: guest type (guests only), gallery, buyer fields. */
export function registrationFields(category: RegistrationCategory, kind: RegistrationKind): RegistrationField[] {
  return [...(category === "guest" ? GUEST_FIELDS : []), ...GALLERY_FIELDS, ...REGISTRATION_KINDS[kind].buyerFields];
}

/** List page title, e.g. "Invitados internacionales". */
export function registrationListTitle(category: RegistrationCategory, kind: RegistrationKind): string {
  return `${REGISTRATION_CATEGORIES[category].title} ${REGISTRATION_KINDS[kind].plural}`;
}

export const INSCRIPTIONS_PATH = "/inscripciones";

/** Segment of the new-registration form, next to the per-id pages. Ids are UUIDs, so they never collide with it. */
export const NEW_REGISTRATION_SEGMENT = "nueva";

/** `/inscripciones/{category}[/{kind}[/{id}]]`. */
export function inscriptionsPath(category: RegistrationCategory, kind?: RegistrationKind, id?: string): string {
  const base = `${INSCRIPTIONS_PATH}/${REGISTRATION_CATEGORIES[category].segment}`;
  if (kind === undefined) return base;
  const list = `${base}/${REGISTRATION_KINDS[kind].segment}`;
  return id === undefined ? list : `${list}/${id}`;
}

export function newRegistrationPath(category: RegistrationCategory, kind: RegistrationKind): string {
  return `${inscriptionsPath(category, kind)}/${NEW_REGISTRATION_SEGMENT}`;
}

/** "compradores" → "buyer"; anything else → null. */
export function parseCategorySegment(segment: string): RegistrationCategory | null {
  return REGISTRATION_CATEGORIES_ORDER.find((c) => REGISTRATION_CATEGORIES[c].segment === segment) ?? null;
}

/** "nacionales" → "national"; anything else → null. */
export function parseKindSegment(segment: string): RegistrationKind | null {
  return REGISTRATION_KINDS_ORDER.find((k) => REGISTRATION_KINDS[k].segment === segment) ?? null;
}

/** Every `{ category, kind }` URL pair, for `generateStaticParams`. */
export function registrationListParams(): { category: string; kind: string }[] {
  return REGISTRATION_CATEGORIES_ORDER.flatMap((category) =>
    REGISTRATION_KINDS_ORDER.map((kind) => ({
      category: REGISTRATION_CATEGORIES[category].segment,
      kind: REGISTRATION_KINDS[kind].segment,
    })),
  );
}
