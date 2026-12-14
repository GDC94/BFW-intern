// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { RegistrationScope } from "./fields";
import {
  deleteRegistration,
  fieldError,
  fullOptions,
  getRegistration,
  isRegistrationComplete,
  isScopeFull,
  listRegistrations,
  quotaError,
  readRegistrations,
  REGISTRATIONS_KEY,
  registrationRows,
  registrationTitle,
  sanitizePhone,
  saveRegistration,
  scopeFullMessage,
  suggestedAccountName,
} from "./storage";

const BUYER_NATIONAL: RegistrationScope = { category: "buyer", kind: "national" };
const BUYER_INTERNATIONAL: RegistrationScope = { category: "buyer", kind: "international" };
const SPECIAL_GUEST: RegistrationScope = { category: "specialGuest" };
const STAFF: RegistrationScope = { category: "staff" };

const NATIONAL = {
  accountName: " Dover Street Market ",
  fullName: " Ana Gómez ",
  jobTitle: "Head Buyer",
  documentType: "Cédula de ciudadanía",
  documentNumber: "123456",
  city: "Medellín",
  address: "Calle 1 # 2-3",
  email: "ana@example.com",
  phone: "+57 300 123 4567",
  buyerRelationship: ["Tienen conversaciones en curso"],
};

/** Only the six required buyer fields. */
const INTERNATIONAL = {
  accountName: "Dover Street Market",
  fullName: "John Doe",
  jobTitle: "Comprador/a Senior",
  email: "john@example.com",
  phoneWithCountryCode: "+34 600 000 000",
  buyerRelationship: ["Ya tienen una relación comercial activa", "Tienen negociaciones en curso"],
};

const GUEST = {
  guestTypes: ["Periodista especializado", "Líder de opinión"],
  fullName: "Laura Díaz",
  guestProfile: "Editora de moda con 10 años de experiencia",
  website: "https://laura.example.com",
  instagram: "@laura",
  email: "laura@example.com",
  phoneWithCountryCode: "+57 310 000 0000",
  guestRelationship: ["Acercamientos en curso"],
};

const staff = (staffProfile: string, fullName = "Persona") => ({
  staffProfile,
  fullName,
  jobTitle: "Asistente",
  email: "persona@example.com",
  phone: "+57 300",
});

describe("registrations storage", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it("starts empty and ignores a corrupt stored value", () => {
    expect(readRegistrations()).toEqual([]);
    window.localStorage.setItem(REGISTRATIONS_KEY, "{not json");
    expect(readRegistrations()).toEqual([]);
    window.localStorage.setItem(REGISTRATIONS_KEY, JSON.stringify([{ id: "x", category: "buyer" }]));
    expect(readRegistrations()).toEqual([]);
  });

  it("stores registrations under the BFW key", () => {
    saveRegistration(BUYER_NATIONAL, NATIONAL);
    expect(JSON.parse(window.localStorage.getItem(REGISTRATIONS_KEY) ?? "[]")).toHaveLength(1);
    expect(REGISTRATIONS_KEY).toBe("bfw:registrations:v1");
  });

  it("saves a new registration with a generated id and trimmed values", () => {
    const saved = saveRegistration(BUYER_NATIONAL, NATIONAL);
    expect(saved).not.toBeNull();
    expect(saved?.id).toBeTruthy();
    expect(saved?.category).toBe("buyer");
    expect(saved?.kind).toBe("national");
    expect(getRegistration(BUYER_NATIONAL, saved!.id)?.values.fullName).toBe("Ana Gómez");
    expect(getRegistration(BUYER_NATIONAL, saved!.id)?.values.accountName).toBe("Dover Street Market");
    expect(getRegistration(BUYER_NATIONAL, saved!.id)?.values.buyerRelationship).toEqual(["Tienen conversaciones en curso"]);
    // The same id never resolves under another list.
    expect(getRegistration(SPECIAL_GUEST, saved!.id)).toBeNull();
    expect(getRegistration(BUYER_INTERNATIONAL, saved!.id)).toBeNull();
  });

  it("has no limit for buyers: four or more registrations in one list are all kept, oldest first", () => {
    vi.useFakeTimers();
    const ids: string[] = [];
    for (let i = 1; i <= 5; i++) {
      vi.setSystemTime(new Date(`2026-12-0${i}T10:00:00.000Z`));
      ids.push(saveRegistration(BUYER_NATIONAL, { ...NATIONAL, fullName: `Persona ${i}` })!.id);
    }
    expect(new Set(ids).size).toBe(5);
    expect(listRegistrations(BUYER_NATIONAL).map((r) => r.values.fullName)).toEqual([
      "Persona 1",
      "Persona 2",
      "Persona 3",
      "Persona 4",
      "Persona 5",
    ]);
  });

  it("keeps buyers, special guests and staff in separate lists", () => {
    saveRegistration(BUYER_NATIONAL, NATIONAL);
    saveRegistration(SPECIAL_GUEST, GUEST);
    saveRegistration(STAFF, staff("Diseñador", "Diseñadora Uno"));
    saveRegistration(BUYER_INTERNATIONAL, INTERNATIONAL);
    expect(listRegistrations(BUYER_NATIONAL).map((r) => r.values.fullName)).toEqual(["Ana Gómez"]);
    expect(listRegistrations(BUYER_INTERNATIONAL).map((r) => r.values.fullName)).toEqual(["John Doe"]);
    expect(listRegistrations(SPECIAL_GUEST).map((r) => r.values.fullName)).toEqual(["Laura Díaz"]);
    expect(listRegistrations(STAFF).map((r) => r.values.fullName)).toEqual(["Diseñadora Uno"]);
  });

  it("refuses a kind on a category without kinds, and a buyer without a kind", () => {
    expect(saveRegistration({ category: "staff", kind: "national" }, staff("Diseñador"))).toBeNull();
    expect(saveRegistration({ category: "buyer" }, NATIONAL)).toBeNull();
    expect(readRegistrations()).toEqual([]);
  });

  it("updates the registration with the same id instead of duplicating it, keeping createdAt", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00.000Z"));
    const { id } = saveRegistration(BUYER_NATIONAL, NATIONAL)!;
    vi.setSystemTime(new Date("2026-12-02T10:00:00.000Z"));
    const updated = saveRegistration(BUYER_NATIONAL, { ...NATIONAL, fullName: "Ana María Gómez" }, id);
    expect(updated?.id).toBe(id);

    const all = readRegistrations();
    expect(all).toHaveLength(1);
    expect(all[0].values.fullName).toBe("Ana María Gómez");
    expect(all[0].createdAt).toBe("2026-12-01T10:00:00.000Z");
    expect(all[0].updatedAt).toBe("2026-12-02T10:00:00.000Z");
  });

  it("refuses to move an id to another list", () => {
    const { id } = saveRegistration(BUYER_NATIONAL, NATIONAL)!;
    expect(saveRegistration(BUYER_INTERNATIONAL, INTERNATIONAL, id)).toBeNull();
    expect(readRegistrations()).toHaveLength(1);
    expect(readRegistrations()[0].kind).toBe("national");
  });

  it("drops fields that do not belong to the form", () => {
    const saved = saveRegistration(BUYER_NATIONAL, { ...NATIONAL, guestTypes: ["Periodista especializado"], language: "Inglés" });
    expect(saved?.values.guestTypes).toBeUndefined();
    expect(saved?.values.language).toBeUndefined();
  });

  it("deletes only the registration with the given id", () => {
    const a = saveRegistration(BUYER_NATIONAL, NATIONAL)!;
    const b = saveRegistration(BUYER_NATIONAL, NATIONAL)!;
    const c = saveRegistration(BUYER_INTERNATIONAL, INTERNATIONAL)!;
    expect(deleteRegistration(a.id)).toBe(true);
    expect(getRegistration(BUYER_NATIONAL, a.id)).toBeNull();
    expect(readRegistrations().map((r) => r.id).sort()).toEqual([b.id, c.id].sort());
  });

  it("refuses a registration with a missing required field or a bad email", () => {
    expect(saveRegistration(BUYER_NATIONAL, { ...NATIONAL, jobTitle: "  " })).toBeNull();
    expect(saveRegistration(BUYER_NATIONAL, { ...NATIONAL, email: "ana@" })).toBeNull();
    expect(saveRegistration(BUYER_NATIONAL, { ...NATIONAL, buyerRelationship: [] })).toBeNull();
    expect(readRegistrations()).toEqual([]);
  });

  it("requires only account, full name, cargo, email, phone and relationship from buyers", () => {
    const required = {
      accountName: "Dover Street Market",
      fullName: "Ana Gómez",
      jobTitle: "Dueño/a",
      email: "ana@example.com",
      phone: "+57 300",
      buyerRelationship: ["No tienen ningún tipo de relación"],
    };
    expect(isRegistrationComplete(BUYER_NATIONAL, required)).toBe(true);
    expect(isRegistrationComplete(BUYER_INTERNATIONAL, INTERNATIONAL)).toBe(true);
    for (const name of Object.keys(required) as (keyof typeof required)[]) {
      const value = name === "buyerRelationship" ? [] : "";
      expect(isRegistrationComplete(BUYER_NATIONAL, { ...required, [name]: value })).toBe(false);
    }
    for (const name of ["documentType", "documentNumber", "city", "address"] as const) {
      expect(fieldError(BUYER_NATIONAL, name, "")).toBeNull();
    }
    for (const name of ["documentType", "documentNumber", "countryCity", "address", "language"] as const) {
      expect(fieldError(BUYER_INTERNATIONAL, name, "")).toBeNull();
    }
  });

  it("accepts only the listed buyer cargos", () => {
    expect(fieldError(BUYER_NATIONAL, "jobTitle", "Head Buyer")).toBeNull();
    expect(fieldError(BUYER_NATIONAL, "jobTitle", "Pirata")).toBe("Completa este campo");
  });

  it("validates every chosen option of a multiple choice field", () => {
    expect(fieldError(BUYER_NATIONAL, "buyerRelationship", [])).toBe("Completa este campo");
    expect(fieldError(BUYER_NATIONAL, "buyerRelationship", undefined)).toBe("Completa este campo");
    expect(fieldError(BUYER_NATIONAL, "buyerRelationship", ["Tienen negociaciones en curso"])).toBeNull();
    expect(
      fieldError(BUYER_NATIONAL, "buyerRelationship", ["Tienen negociaciones en curso", "Somos primos"]),
    ).toBe("Completa este campo");
    expect(fieldError(SPECIAL_GUEST, "guestTypes", ["Creador de contenido", "Consumidor de moda especializado"])).toBeNull();
  });

  it("requires the special guest's type, name, profile, website, Instagram, email, phone and relationship", () => {
    expect(isRegistrationComplete(SPECIAL_GUEST, GUEST)).toBe(true);
    for (const name of Object.keys(GUEST) as (keyof typeof GUEST)[]) {
      const value = Array.isArray(GUEST[name]) ? [] : "";
      expect(isRegistrationComplete(SPECIAL_GUEST, { ...GUEST, [name]: value })).toBe(false);
    }
    for (const name of ["documentType", "documentNumber", "countryCity", "address", "language"] as const) {
      expect(fieldError(SPECIAL_GUEST, name, "")).toBeNull();
    }
    const saved = saveRegistration(SPECIAL_GUEST, { ...GUEST, language: "Inglés", documentType: "Pasaporte" });
    // Multiple choices are stored in option order, whatever the order they were picked in.
    expect(saved?.values.guestTypes).toEqual(["Líder de opinión", "Periodista especializado"]);
    expect(saved?.values.language).toBe("Inglés");
  });

  it("requires the staff profile, name, cargo, email and phone", () => {
    const values = staff("Servicios");
    expect(isRegistrationComplete(STAFF, values)).toBe(true);
    for (const name of Object.keys(values) as (keyof typeof values)[]) {
      expect(isRegistrationComplete(STAFF, { ...values, [name]: "" })).toBe(false);
    }
    expect(fieldError(STAFF, "staffProfile", "Modelo")).toBe("Completa este campo");
    // Staff cargo is free text, not the buyer list.
    expect(fieldError(STAFF, "jobTitle", "Productor")).toBeNull();
  });

  describe("staff quota", () => {
    it("rejects a fourth Diseñador with a clear message", () => {
      for (const n of [1, 2, 3]) expect(saveRegistration(STAFF, staff("Diseñador", `D${n}`))).not.toBeNull();
      expect(quotaError(STAFF, staff("Diseñador"))).toBe("Ya completaste los cupos de Diseñador (3)");
      expect(saveRegistration(STAFF, staff("Diseñador", "D4"))).toBeNull();
      expect(listRegistrations(STAFF)).toHaveLength(3);
      expect(fullOptions(STAFF).staffProfile).toEqual(["Diseñador"]);
      // Servicios still has room.
      expect(saveRegistration(STAFF, staff("Servicios", "S1"))).not.toBeNull();
    });

    it("rejects a third Servicios", () => {
      saveRegistration(STAFF, staff("Servicios", "S1"));
      saveRegistration(STAFF, staff("Servicios", "S2"));
      expect(quotaError(STAFF, staff("Servicios"))).toBe("Ya completaste los cupos de Servicios (2)");
      expect(saveRegistration(STAFF, staff("Servicios", "S3"))).toBeNull();
      expect(listRegistrations(STAFF)).toHaveLength(2);
    });

    it("lets an existing registration keep its own slot when edited", () => {
      const ids = [1, 2, 3].map((n) => saveRegistration(STAFF, staff("Diseñador", `D${n}`))!.id);
      expect(quotaError(STAFF, staff("Diseñador"), ids[0])).toBeNull();
      expect(fullOptions(STAFF, ids[0]).staffProfile).toEqual([]);
      const edited = saveRegistration(STAFF, staff("Diseñador", "D1 editado"), ids[0]);
      expect(edited?.values.fullName).toBe("D1 editado");
      // Moving a Servicios into the full Diseñador quota is refused.
      const s = saveRegistration(STAFF, staff("Servicios", "S1"))!;
      expect(saveRegistration(STAFF, staff("Diseñador", "S1"), s.id)).toBeNull();
    });

    it("is full only when every profile is full", () => {
      expect(isScopeFull(STAFF)).toBe(false);
      for (const n of [1, 2, 3]) saveRegistration(STAFF, staff("Diseñador", `D${n}`));
      saveRegistration(STAFF, staff("Servicios", "S1"));
      expect(isScopeFull(STAFF)).toBe(false);
      saveRegistration(STAFF, staff("Servicios", "S2"));
      expect(isScopeFull(STAFF)).toBe(true);
      expect(scopeFullMessage(STAFF)).toBe("Ya completaste todos los cupos: Diseñador (3) y Servicios (2).");
      // Other lists have no quota.
      expect(isScopeFull(BUYER_NATIONAL)).toBe(false);
      expect(quotaError(BUYER_NATIONAL, NATIONAL)).toBeNull();
    });
  });

  it("reads legacy records without crashing: drops unknown categories and maps the gallery name", () => {
    window.localStorage.setItem(
      REGISTRATIONS_KEY,
      JSON.stringify([
        {
          id: "old-buyer",
          category: "buyer",
          kind: "national",
          values: { galleryName: "Galería Sur", fullName: "Ana Gómez", email: "ana@example.com" },
          createdAt: "2026-12-01T10:00:00.000Z",
          updatedAt: "2026-12-01T10:00:00.000Z",
        },
        {
          id: "old-guest",
          category: "guest",
          kind: "national",
          values: { guestType: "Medios", fullName: "Invitado viejo" },
          createdAt: "2026-12-01T10:00:00.000Z",
          updatedAt: "2026-12-01T10:00:00.000Z",
        },
      ]),
    );
    const all = readRegistrations();
    expect(all.map((r) => r.id)).toEqual(["old-buyer"]);
    expect(all[0].values.accountName).toBe("Galería Sur");
    expect(getRegistration(BUYER_NATIONAL, "old-buyer")?.values.fullName).toBe("Ana Gómez");
    // A new save keeps the legacy buyer.
    saveRegistration(BUYER_NATIONAL, NATIONAL);
    expect(listRegistrations(BUYER_NATIONAL)).toHaveLength(2);
  });

  it("skips only the malformed records and keeps the valid ones", () => {
    const valid = {
      id: "old-buyer",
      category: "buyer",
      kind: "international",
      values: { galleryName: "Gal Norte", fullName: "John", phoneWithCountryCode: "+34", language: "Inglés" },
      createdAt: "2026-12-02T10:00:00.000Z",
      updatedAt: "2026-12-02T10:00:00.000Z",
    };
    window.localStorage.setItem(
      REGISTRATIONS_KEY,
      JSON.stringify([{ id: 5 }, null, "x", { ...valid, values: { ...valid.values, phone: 7 } }]),
    );
    const all = readRegistrations();
    expect(all.map((r) => r.id)).toEqual(["old-buyer"]);
    expect(all[0].values).toEqual({
      accountName: "Gal Norte",
      fullName: "John",
      phoneWithCountryCode: "+34",
      language: "Inglés",
    });
  });

  it("rejects moving an existing staff member into a full profile", () => {
    const first = saveRegistration(STAFF, staff("Diseñador", "D1"))!;
    saveRegistration(STAFF, staff("Servicios", "S1"));
    saveRegistration(STAFF, staff("Servicios", "S2"));
    expect(saveRegistration(STAFF, staff("Servicios", "D1"), first.id)).toBeNull();
    expect(getRegistration(STAFF, first.id)?.values.staffProfile).toBe("Diseñador");
  });

  it("explains why a field is invalid", () => {
    expect(fieldError(BUYER_NATIONAL, "fullName", "  ")).toBe("Completa este campo");
    expect(fieldError(BUYER_NATIONAL, "email", "ana.example.com")).toBe("Ingresa un correo válido");
    expect(fieldError(BUYER_NATIONAL, "email", "ana@example.com")).toBeNull();
    expect(fieldError(BUYER_INTERNATIONAL, "address", "")).toBeNull();
  });

  it("keeps only digits and phone punctuation", () => {
    expect(sanitizePhone("+57 (300) 123-45.67 ext abc")).toBe("+57 (300) 123-45.67  ");
  });

  it("suggests the account name of another saved registration", () => {
    expect(suggestedAccountName()).toBe("");
    saveRegistration(BUYER_INTERNATIONAL, { ...INTERNATIONAL, accountName: "Galería Norte" });
    expect(suggestedAccountName()).toBe("Galería Norte");
    // A later registration without an account (staff) does not erase the suggestion.
    saveRegistration(STAFF, staff("Diseñador"));
    expect(suggestedAccountName()).toBe("Galería Norte");
  });

  it("titles a registration by its full name, else by its position", () => {
    const saved = saveRegistration(BUYER_NATIONAL, { ...NATIONAL, fullName: "gERMAN   derbes" })!;
    expect(registrationTitle(saved, 1)).toBe("German Derbes");
    expect(registrationTitle({ ...saved, values: { ...saved.values, fullName: "" } }, 4)).toBe("Inscripción 4");
  });

  it("turns registrations into spreadsheet rows with every field of every form", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00.000Z"));
    saveRegistration(STAFF, staff("Diseñador", "Diseñadora Uno"));
    vi.setSystemTime(new Date("2026-12-02T10:00:00.000Z"));
    saveRegistration(SPECIAL_GUEST, GUEST);
    vi.setSystemTime(new Date("2026-12-03T10:00:00.000Z"));
    saveRegistration(BUYER_INTERNATIONAL, { ...INTERNATIONAL, language: "Inglés" });
    vi.setSystemTime(new Date("2026-12-04T10:00:00.000Z"));
    saveRegistration(BUYER_NATIONAL, NATIONAL);
    const rows = registrationRows(readRegistrations());

    const header = rows[0];
    expect(header).toEqual([
      "Categoría",
      "Tipo",
      "Tipo de invitado",
      "Perfil de la persona",
      "Nombre de la cuenta",
      "Nombre completo",
      "Cargo",
      "Perfil del invitado (pertinencia)",
      "Página web",
      "Cuenta de Instagram",
      "Tipo de documento",
      "Número de documento",
      "Ciudad de residencia",
      "País y ciudad de residencia",
      "Dirección de residencia",
      "Correo electrónico (personal, no genérico)",
      "Número de celular (personal, no genérico)",
      "Número de celular con código del país (personal, no genérico)",
      "Idioma preferido para la comunicación",
      "Su relación con este comprador",
      "Su relación con este invitado",
      "Fecha de inscripción",
    ]);
    const cell = (row: string[], column: string) => row[header.indexOf(column)];

    // Buyers (nationals first), then special guests, then staff.
    expect(rows.slice(1).map((r) => [r[0], r[1]])).toEqual([
      ["Comprador", "Nacional"],
      ["Comprador", "Internacional"],
      ["Invitado especial", ""],
      ["Equipo de trabajo", ""],
    ]);
    expect(cell(rows[1], "Nombre de la cuenta")).toBe("Dover Street Market");
    expect(cell(rows[1], "Cargo")).toBe("Head Buyer");
    expect(cell(rows[1], "Ciudad de residencia")).toBe("Medellín");
    expect(cell(rows[1], "Su relación con este comprador")).toBe("Tienen conversaciones en curso");
    expect(cell(rows[2], "Su relación con este comprador")).toBe(
      "Ya tienen una relación comercial activa, Tienen negociaciones en curso",
    );
    expect(cell(rows[2], "Idioma preferido para la comunicación")).toBe("Inglés");
    expect(cell(rows[3], "Tipo de invitado")).toBe("Líder de opinión, Periodista especializado");
    expect(cell(rows[3], "Nombre completo")).toBe("Laura Díaz");
    expect(cell(rows[3], "Cuenta de Instagram")).toBe("@laura");
    expect(cell(rows[3], "Su relación con este invitado")).toBe("Acercamientos en curso");
    expect(cell(rows[4], "Perfil de la persona")).toBe("Diseñador");
    expect(cell(rows[4], "Cargo")).toBe("Asistente");
    expect(cell(rows[4], "Nombre de la cuenta")).toBe("");
    expect(rows[1].at(-1)).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
  });
});
