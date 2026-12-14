/**
 * Single source of the registration forms: the form, its validation, the
 * routes and the admin export all read these definitions, so a field cannot
 * exist in one and not the others.
 *
 * A category either splits into kinds (buyers: national / international, each
 * with its own form and URL level) or has one form (special guests, staff).
 * Fields follow the BFW "Formularios sitio privado" document.
 */

export type RegistrationCategory = "buyer" | "specialGuest" | "staff";
export type RegistrationKind = "national" | "international";

export const REGISTRATION_CATEGORIES_ORDER: readonly RegistrationCategory[] = ["buyer", "specialGuest", "staff"];
export const REGISTRATION_KINDS_ORDER: readonly RegistrationKind[] = ["national", "international"];

/**
 * The list a registration belongs to: a category, plus its kind when the
 * category splits into kinds. Use `isKnownScope` before trusting one.
 */
export type RegistrationScope = { category: RegistrationCategory; kind?: RegistrationKind };

/** Every field name, in spreadsheet column order. */
export const REGISTRATION_FIELD_NAMES = [
  "guestTypes",
  "staffProfile",
  "accountName",
  "fullName",
  "jobTitle",
  "guestProfile",
  "website",
  "instagram",
  "documentType",
  "documentNumber",
  "city",
  "countryCity",
  "address",
  "email",
  "phone",
  "phoneWithCountryCode",
  "language",
  "buyerRelationship",
  "guestRelationship",
] as const;

export type RegistrationFieldName = (typeof REGISTRATION_FIELD_NAMES)[number];
/** Multiple choice fields, stored as the chosen options (a string list) in option order. */
export const MULTI_FIELD_NAMES = ["guestTypes", "buyerRelationship", "guestRelationship"] as const satisfies readonly RegistrationFieldName[];
export type MultiFieldName = (typeof MULTI_FIELD_NAMES)[number];
export type TextFieldName = Exclude<RegistrationFieldName, MultiFieldName>;

export type RegistrationValues = { [K in TextFieldName]?: string } & { [K in MultiFieldName]?: string[] };
export type RegistrationValue = string | readonly string[] | undefined;

type BaseField = {
  label: string;
  required: boolean;
  placeholder?: string;
  autoComplete?: string;
  /** Spreadsheet header when the label differs between forms (e.g. "Nombre completo del comprador"). */
  exportLabel?: string;
};

export type TextField = BaseField & { name: TextFieldName; input: "text" | "email" | "tel" | "url" | "textarea" };

export type SelectField = BaseField & {
  name: TextFieldName;
  input: "select";
  options: readonly string[];
  /** Most registrations of the same list that may pick each option; options without an entry are unlimited. */
  quotas?: Readonly<Record<string, number>>;
};

export type MultiSelectField = BaseField & { name: MultiFieldName; input: "multiselect"; options: readonly string[] };

export type RegistrationField = TextField | SelectField | MultiSelectField;

export type RegistrationSection = { label: string; fields: RegistrationField[] };

export type RegistrationCategoryConfig = {
  /** Spreadsheet "Categoría" cell. */
  label: string;
  /** Page title and breadcrumb label, e.g. "Compradores". */
  title: string;
  /** Lower-case noun used in buttons and toasts, e.g. "comprador". */
  noun: string;
  /** URL segment under `/inscripciones`. */
  segment: string;
  /** Text under the title of the kind choice page, or of the list page when there are no kinds. */
  description: string;
  /** Kinds the category splits into; empty when it has one form and no kind step. */
  kinds: readonly RegistrationKind[];
  /** Field shown next to the email on a registration card. */
  summaryField: RegistrationFieldName;
  /** Form sections, in order; `kind` is undefined for categories without kinds. */
  sections: (kind: RegistrationKind | undefined) => RegistrationSection[];
};

export type RegistrationKindConfig = {
  /** Spreadsheet "Tipo" cell and choice card title. */
  label: string;
  /** Plural suffix of the list title, e.g. "nacionales" in "Compradores nacionales". */
  plural: string;
  /** URL segment under `/inscripciones/{category}`. */
  segment: string;
  /** Short text on the choice card. */
  description: string;
};

const PERSONAL = "(personal, no genérico)";

export const BUYER_JOB_TITLES = [
  "Dueño/a",
  "Director/a de compras",
  "Head Buyer",
  "Comprador/a Senior",
  "Comprador/a",
  "Asistente de compras",
  "Otro",
] as const;

export const BUYER_RELATIONSHIPS = [
  "Ya tienen una relación comercial activa",
  "Tienen conversaciones en curso",
  "Tienen negociaciones en curso",
  "No tienen ningún tipo de relación",
] as const;

export const GUEST_TYPES = [
  "Creador de contenido",
  "Líder de opinión",
  "Periodista especializado",
  "Consumidor de moda especializado",
] as const;

export const GUEST_RELATIONSHIPS = [
  "Tiene una relación activa con su marca",
  "Acercamientos en curso",
  "No tienen ningún tipo de relación",
] as const;

/** Staff profiles and how many people of each profile a participant can accredit. */
export const STAFF_PROFILE_QUOTAS = { Diseñador: 3, Servicios: 2 } as const satisfies Record<string, number>;

const DOCUMENT_TYPES = ["Cédula de ciudadanía", "Cédula de extranjería", "Pasaporte", "Documento nacional de identidad", "Otro"];
const LANGUAGES = ["Español", "Inglés"];

const fullName = (label: string): RegistrationField => ({
  name: "fullName",
  label,
  required: true,
  input: "text",
  autoComplete: "off",
  exportLabel: "Nombre completo",
});
const documentType = (options: readonly string[]): RegistrationField => ({
  name: "documentType",
  label: "Tipo de documento",
  required: false,
  input: "select",
  options,
});
const optionalText = (name: TextFieldName, label: string): RegistrationField => ({
  name,
  label,
  required: false,
  input: "text",
  autoComplete: "off",
});
const EMAIL: RegistrationField = {
  name: "email",
  label: `Correo electrónico ${PERSONAL}`,
  required: true,
  input: "email",
  autoComplete: "off",
};
const PHONE: RegistrationField = {
  name: "phone",
  label: `Número de celular ${PERSONAL}`,
  required: true,
  input: "tel",
  autoComplete: "off",
};
const PHONE_WITH_COUNTRY_CODE: RegistrationField = {
  name: "phoneWithCountryCode",
  label: `Número de celular con código del país ${PERSONAL}`,
  required: true,
  input: "tel",
  autoComplete: "off",
};
const LANGUAGE: RegistrationField = {
  name: "language",
  label: "Idioma preferido para la comunicación",
  required: false,
  input: "select",
  options: LANGUAGES,
};

const ACCOUNT_SECTION: RegistrationSection = {
  label: "Datos de la cuenta",
  fields: [
    {
      name: "accountName",
      label: "Nombre de la cuenta",
      required: true,
      input: "text",
      placeholder: "Ej: Dover Street Market",
      autoComplete: "organization",
    },
  ],
};

const BUYER_JOB_TITLE: RegistrationField = {
  name: "jobTitle",
  label: "Cargo",
  required: true,
  input: "select",
  options: BUYER_JOB_TITLES,
};
const BUYER_RELATIONSHIP: RegistrationField = {
  name: "buyerRelationship",
  label: "Su relación con este comprador",
  required: true,
  input: "multiselect",
  options: BUYER_RELATIONSHIPS,
};

const BUYER_SECTIONS: Record<RegistrationKind, RegistrationSection> = {
  national: {
    label: "Compradores nacionales en Colombia",
    fields: [
      fullName("Nombre completo del comprador"),
      BUYER_JOB_TITLE,
      documentType(["Cédula de ciudadanía", "Cédula de extranjería", "Pasaporte", "Permiso por Protección Temporal"]),
      optionalText("documentNumber", "Número de documento"),
      optionalText("city", "Ciudad de residencia"),
      optionalText("address", "Dirección de residencia"),
      EMAIL,
      PHONE,
      BUYER_RELATIONSHIP,
    ],
  },
  international: {
    label: "Compradores internacionales",
    fields: [
      fullName("Nombre completo del comprador"),
      BUYER_JOB_TITLE,
      documentType(["Pasaporte", "Documento nacional de identidad", "Otro"]),
      optionalText("documentNumber", "Número de documento"),
      optionalText("countryCity", "País y ciudad de residencia"),
      optionalText("address", "Dirección de residencia"),
      EMAIL,
      PHONE_WITH_COUNTRY_CODE,
      LANGUAGE,
      BUYER_RELATIONSHIP,
    ],
  },
};

const SPECIAL_GUEST_SECTION: RegistrationSection = {
  label: "Datos del invitado",
  fields: [
    { name: "guestTypes", label: "Tipo de invitado", required: true, input: "multiselect", options: GUEST_TYPES },
    fullName("Nombre completo del invitado"),
    { name: "guestProfile", label: "Perfil del invitado (pertinencia)", required: true, input: "textarea" },
    { name: "website", label: "Página web", required: true, input: "url", autoComplete: "off" },
    { name: "instagram", label: "Cuenta de Instagram", required: true, input: "text", autoComplete: "off" },
    documentType(DOCUMENT_TYPES),
    optionalText("documentNumber", "Número de documento"),
    optionalText("countryCity", "País y ciudad de residencia"),
    optionalText("address", "Dirección de residencia"),
    EMAIL,
    PHONE_WITH_COUNTRY_CODE,
    LANGUAGE,
    {
      name: "guestRelationship",
      label: "Su relación con este invitado",
      required: true,
      input: "multiselect",
      options: GUEST_RELATIONSHIPS,
    },
  ],
};

const STAFF_SECTION: RegistrationSection = {
  label: "Datos de la persona",
  fields: [
    {
      name: "staffProfile",
      label: "Perfil de la persona",
      required: true,
      input: "select",
      options: Object.keys(STAFF_PROFILE_QUOTAS),
      quotas: STAFF_PROFILE_QUOTAS,
    },
    fullName("Nombre completo de la persona"),
    { name: "jobTitle", label: "Cargo", required: true, input: "text", autoComplete: "off" },
    documentType(DOCUMENT_TYPES),
    optionalText("documentNumber", "Número de documento"),
    optionalText("countryCity", "País y ciudad de residencia"),
    optionalText("address", "Dirección de residencia"),
    EMAIL,
    PHONE,
  ],
};

export const REGISTRATION_CATEGORIES: Record<RegistrationCategory, RegistrationCategoryConfig> = {
  buyer: {
    label: "Comprador",
    title: "Compradores",
    noun: "comprador",
    segment: "compradores",
    description: "Elige si vas a inscribir compradores nacionales o internacionales.",
    kinds: REGISTRATION_KINDS_ORDER,
    summaryField: "jobTitle",
    sections: (kind) => (kind === undefined ? [] : [ACCOUNT_SECTION, BUYER_SECTIONS[kind]]),
  },
  specialGuest: {
    label: "Invitado especial",
    title: "Invitados especiales",
    noun: "invitado",
    segment: "invitados-especiales",
    description:
      "Inscribe a los creadores de contenido, líderes de opinión, periodistas y consumidores de moda especializados que invitas a BFW.",
    kinds: [],
    summaryField: "guestTypes",
    sections: () => [SPECIAL_GUEST_SECTION],
  },
  staff: {
    label: "Equipo de trabajo",
    title: "Equipo de trabajo",
    noun: "integrante",
    segment: "equipo-de-trabajo",
    description: `Acredita a las personas de tu equipo: hasta ${STAFF_PROFILE_QUOTAS.Diseñador} con perfil Diseñador y ${STAFF_PROFILE_QUOTAS.Servicios} con perfil Servicios.`,
    kinds: [],
    summaryField: "staffProfile",
    sections: () => [STAFF_SECTION],
  },
};

export const REGISTRATION_KINDS: Record<RegistrationKind, RegistrationKindConfig> = {
  national: {
    label: "Nacional",
    plural: "nacionales",
    segment: "nacionales",
    description: "Personas con residencia en Colombia.",
  },
  international: {
    label: "Internacional",
    plural: "internacionales",
    segment: "internacionales",
    description: "Personas con residencia fuera de Colombia.",
  },
};

/** Whether `category` splits into kinds (and so has a kind choice page). */
export function hasKinds(category: RegistrationCategory): boolean {
  return REGISTRATION_CATEGORIES[category].kinds.length > 0;
}

/** True when the category exists and the kind is one of its kinds (or absent for a category without kinds). */
export function isKnownScope(scope: { category: unknown; kind?: unknown }): scope is RegistrationScope {
  if (!REGISTRATION_CATEGORIES_ORDER.includes(scope.category as RegistrationCategory)) return false;
  const { kinds } = REGISTRATION_CATEGORIES[scope.category as RegistrationCategory];
  return kinds.length === 0 ? scope.kind === undefined : kinds.includes(scope.kind as RegistrationKind);
}

export function isSameScope(a: RegistrationScope, b: RegistrationScope): boolean {
  return a.category === b.category && a.kind === b.kind;
}

/** Every list, in display and export order: buyers by kind, then the single-form categories. */
export const REGISTRATION_SCOPES: readonly RegistrationScope[] = REGISTRATION_CATEGORIES_ORDER.flatMap((category) =>
  hasKinds(category)
    ? REGISTRATION_CATEGORIES[category].kinds.map((kind): RegistrationScope => ({ category, kind }))
    : [{ category }],
);

/** The form sections of `scope`, or none when the scope is unknown. */
export function registrationSections(scope: RegistrationScope): RegistrationSection[] {
  if (!isKnownScope(scope)) return [];
  return REGISTRATION_CATEGORIES[scope.category].sections(scope.kind);
}

/** Every field of the `scope` form, in form order. */
export function registrationFields(scope: RegistrationScope): RegistrationField[] {
  return registrationSections(scope).flatMap((section) => section.fields);
}

/** List page title, e.g. "Compradores internacionales" or "Equipo de trabajo". */
export function registrationListTitle(scope: RegistrationScope): string {
  const { title } = REGISTRATION_CATEGORIES[scope.category];
  return scope.kind === undefined ? title : `${title} ${REGISTRATION_KINDS[scope.kind].plural}`;
}

export const INSCRIPTIONS_PATH = "/inscripciones";

/** Segment of the new-registration form, next to the per-id pages. Ids are UUIDs, so they never collide with it. */
export const NEW_REGISTRATION_SEGMENT = "nueva";

/** `/inscripciones/{category}`: the kind choice page, or the list itself for a category without kinds. */
export function categoryPath(category: RegistrationCategory): string {
  return `${INSCRIPTIONS_PATH}/${REGISTRATION_CATEGORIES[category].segment}`;
}

/** `/inscripciones/{category}[/{kind}]`. */
export function listPath(scope: RegistrationScope): string {
  const base = categoryPath(scope.category);
  return scope.kind === undefined ? base : `${base}/${REGISTRATION_KINDS[scope.kind].segment}`;
}

export function registrationPath(scope: RegistrationScope, id: string): string {
  return `${listPath(scope)}/${id}`;
}

export function newRegistrationPath(scope: RegistrationScope): string {
  return `${listPath(scope)}/${NEW_REGISTRATION_SEGMENT}`;
}

/** The page a path under `/inscripciones` shows. */
export type InscriptionRoute =
  | { view: "choice"; category: RegistrationCategory }
  | { view: "list"; scope: RegistrationScope }
  | { view: "form"; scope: RegistrationScope; id?: string };

/** Resolves the segments after `/inscripciones` to a page, or null when no page lives there. */
export function parseInscriptionPath(segments: readonly string[]): InscriptionRoute | null {
  const [categorySegment, ...rest] = segments;
  const category = REGISTRATION_CATEGORIES_ORDER.find((c) => REGISTRATION_CATEGORIES[c].segment === categorySegment);
  if (category === undefined) return null;

  let scope: RegistrationScope = { category };
  if (hasKinds(category)) {
    if (rest.length === 0) return { view: "choice", category };
    const kindSegment = rest.shift();
    const kind = REGISTRATION_CATEGORIES[category].kinds.find((k) => REGISTRATION_KINDS[k].segment === kindSegment);
    if (kind === undefined) return null;
    scope = { category, kind };
  }

  if (rest.length === 0) return { view: "list", scope };
  if (rest.length > 1) return null;
  return rest[0] === NEW_REGISTRATION_SEGMENT ? { view: "form", scope } : { view: "form", scope, id: rest[0] };
}

/** Every path under `/inscripciones` known at build time (choice, list and new-registration pages), for `generateStaticParams`. */
export function inscriptionStaticParams(): { path: string[] }[] {
  return REGISTRATION_CATEGORIES_ORDER.flatMap((category) => {
    const categorySegment = REGISTRATION_CATEGORIES[category].segment;
    const lists = hasKinds(category)
      ? REGISTRATION_CATEGORIES[category].kinds.map((kind) => [categorySegment, REGISTRATION_KINDS[kind].segment])
      : [[categorySegment]];
    return [
      ...(hasKinds(category) ? [[categorySegment]] : []),
      ...lists.flatMap((list) => [list, [...list, NEW_REGISTRATION_SEGMENT]]),
    ].map((path) => ({ path }));
  });
}
