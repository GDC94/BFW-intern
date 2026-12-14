// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  deleteRegistration,
  fieldError,
  getRegistration,
  isRegistrationComplete,
  listRegistrations,
  readRegistrations,
  REGISTRATIONS_KEY,
  registrationRows,
  registrationTitle,
  sanitizePhone,
  saveRegistration,
  suggestedGalleryName,
} from "./storage";

const NATIONAL = {
  galleryName: " Galería Sur ",
  fullName: " Ana Gómez ",
  documentType: "Cédula de ciudadanía",
  documentNumber: "123456",
  city: "Medellín",
  address: "Calle 1 # 2-3",
  email: "ana@example.com",
  phone: "+57 300 123 4567",
};

const INTERNATIONAL = {
  galleryName: "Galería Sur",
  fullName: "John Doe",
  countryCity: "España, Madrid",
  email: "john@example.com",
  phoneWithCountryCode: "+34 600 000 000",
  language: "Inglés",
};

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
    saveRegistration("buyer", "national", NATIONAL);
    expect(JSON.parse(window.localStorage.getItem(REGISTRATIONS_KEY) ?? "[]")).toHaveLength(1);
    expect(REGISTRATIONS_KEY).toBe("bfw:registrations:v1");
  });

  it("saves a new registration with a generated id and trimmed values", () => {
    const saved = saveRegistration("buyer", "national", NATIONAL);
    expect(saved).not.toBeNull();
    expect(saved?.id).toBeTruthy();
    expect(saved?.category).toBe("buyer");
    expect(saved?.kind).toBe("national");
    expect(getRegistration("buyer", "national", saved!.id)?.values.fullName).toBe("Ana Gómez");
    expect(getRegistration("buyer", "national", saved!.id)?.values.galleryName).toBe("Galería Sur");
    // The same id never resolves under another list.
    expect(getRegistration("guest", "national", saved!.id)).toBeNull();
    expect(getRegistration("buyer", "international", saved!.id)).toBeNull();
  });

  it("has no limit: four or more registrations in one list are all kept, oldest first", () => {
    vi.useFakeTimers();
    const ids: string[] = [];
    for (let i = 1; i <= 5; i++) {
      vi.setSystemTime(new Date(`2026-12-0${i}T10:00:00.000Z`));
      ids.push(saveRegistration("buyer", "national", { ...NATIONAL, fullName: `Persona ${i}` })!.id);
    }
    expect(new Set(ids).size).toBe(5);
    expect(listRegistrations("buyer", "national").map((r) => r.values.fullName)).toEqual([
      "Persona 1",
      "Persona 2",
      "Persona 3",
      "Persona 4",
      "Persona 5",
    ]);
  });

  it("keeps buyers and guests, nationals and internationals in separate lists", () => {
    saveRegistration("buyer", "national", NATIONAL);
    saveRegistration("guest", "national", { ...NATIONAL, fullName: "Invitada", guestType: "Medios" });
    saveRegistration("buyer", "international", INTERNATIONAL);
    expect(listRegistrations("buyer", "national").map((r) => r.values.fullName)).toEqual(["Ana Gómez"]);
    expect(listRegistrations("guest", "national").map((r) => r.values.fullName)).toEqual(["Invitada"]);
    expect(listRegistrations("buyer", "international").map((r) => r.values.fullName)).toEqual(["John Doe"]);
    expect(listRegistrations("guest", "international")).toEqual([]);
  });

  it("updates the registration with the same id instead of duplicating it, keeping createdAt", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00.000Z"));
    const { id } = saveRegistration("buyer", "national", NATIONAL)!;
    vi.setSystemTime(new Date("2026-12-02T10:00:00.000Z"));
    const updated = saveRegistration("buyer", "national", { ...NATIONAL, fullName: "Ana María Gómez" }, id);
    expect(updated?.id).toBe(id);

    const all = readRegistrations();
    expect(all).toHaveLength(1);
    expect(all[0].values.fullName).toBe("Ana María Gómez");
    expect(all[0].createdAt).toBe("2026-12-01T10:00:00.000Z");
    expect(all[0].updatedAt).toBe("2026-12-02T10:00:00.000Z");
  });

  it("refuses to move an id to another list", () => {
    const { id } = saveRegistration("buyer", "national", NATIONAL)!;
    expect(saveRegistration("guest", "national", { ...NATIONAL, guestType: "Otro" }, id)).toBeNull();
    expect(readRegistrations()).toHaveLength(1);
    expect(readRegistrations()[0].category).toBe("buyer");
  });

  it("drops fields that do not belong to the form", () => {
    const saved = saveRegistration("buyer", "national", { ...NATIONAL, guestType: "Speaker", language: "Inglés" });
    expect(saved?.values.guestType).toBeUndefined();
    expect(saved?.values.language).toBeUndefined();
  });

  it("deletes only the registration with the given id", () => {
    const a = saveRegistration("buyer", "national", NATIONAL)!;
    const b = saveRegistration("buyer", "national", NATIONAL)!;
    const c = saveRegistration("buyer", "international", INTERNATIONAL)!;
    expect(deleteRegistration(a.id)).toBe(true);
    expect(getRegistration("buyer", "national", a.id)).toBeNull();
    expect(readRegistrations().map((r) => r.id).sort()).toEqual([b.id, c.id].sort());
  });

  it("refuses a registration with a missing required field or a bad email", () => {
    expect(saveRegistration("buyer", "national", { ...NATIONAL, city: "  " })).toBeNull();
    expect(saveRegistration("buyer", "national", { ...NATIONAL, email: "ana@" })).toBeNull();
    expect(readRegistrations()).toEqual([]);
  });

  it("accepts an international registration without its optional fields", () => {
    expect(isRegistrationComplete("buyer", "international", INTERNATIONAL)).toBe(true);
    expect(saveRegistration("buyer", "international", INTERNATIONAL)).not.toBeNull();
    expect(isRegistrationComplete("buyer", "international", { ...INTERNATIONAL, language: "" })).toBe(false);
    // The national form requires document and address fields.
    expect(isRegistrationComplete("buyer", "national", { ...NATIONAL, documentNumber: "" })).toBe(false);
  });

  it("requires a valid guest type for guests only", () => {
    expect(isRegistrationComplete("guest", "national", NATIONAL)).toBe(false);
    expect(isRegistrationComplete("guest", "national", { ...NATIONAL, guestType: "Pirata" })).toBe(false);
    expect(isRegistrationComplete("guest", "national", { ...NATIONAL, guestType: "Influencer" })).toBe(true);
    expect(isRegistrationComplete("buyer", "national", NATIONAL)).toBe(true);
    expect(fieldError("guest", "international", "guestType", "")).toBe("Completa este campo");
    expect(fieldError("buyer", "international", "guestType", "")).toBeNull();
    const saved = saveRegistration("guest", "international", { ...INTERNATIONAL, guestType: "Speaker" });
    expect(saved?.values.guestType).toBe("Speaker");
  });

  it("explains why a field is invalid", () => {
    expect(fieldError("buyer", "national", "fullName", "  ")).toBe("Completa este campo");
    expect(fieldError("buyer", "national", "email", "ana.example.com")).toBe("Ingresa un correo válido");
    expect(fieldError("buyer", "national", "email", "ana@example.com")).toBeNull();
    expect(fieldError("buyer", "international", "address", "")).toBeNull();
  });

  it("keeps only digits and phone punctuation", () => {
    expect(sanitizePhone("+57 (300) 123-45.67 ext abc")).toBe("+57 (300) 123-45.67  ");
  });

  it("suggests the gallery name of another saved registration", () => {
    expect(suggestedGalleryName()).toBe("");
    saveRegistration("buyer", "international", { ...INTERNATIONAL, galleryName: "Galería Norte" });
    expect(suggestedGalleryName()).toBe("Galería Norte");
  });

  it("titles a registration by its full name, else by its position", () => {
    const saved = saveRegistration("buyer", "national", { ...NATIONAL, fullName: "gERMAN   derbes" })!;
    expect(registrationTitle(saved, 1)).toBe("German Derbes");
    expect(registrationTitle({ ...saved, values: { ...saved.values, fullName: "" } }, 4)).toBe("Inscripción 4");
  });

  it("turns registrations into spreadsheet rows with category, kind, guest type and every field", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00.000Z"));
    saveRegistration("guest", "international", { ...INTERNATIONAL, fullName: "Guest Doe", guestType: "Influencer" });
    vi.setSystemTime(new Date("2026-12-02T10:00:00.000Z"));
    saveRegistration("buyer", "international", INTERNATIONAL);
    vi.setSystemTime(new Date("2026-12-03T10:00:00.000Z"));
    saveRegistration("buyer", "national", NATIONAL);
    const rows = registrationRows(readRegistrations());

    expect(rows[0]).toEqual([
      "Categoría",
      "Tipo",
      "Tipo de invitado",
      "Nombre de la galería",
      "Nombre completo del comprador",
      "Tipo de documento",
      "Número de documento",
      "Ciudad de residencia",
      "País y ciudad de residencia",
      "Dirección de residencia",
      "Correo electrónico",
      "Número de celular",
      "Número de celular con código del país",
      "Idioma preferido para la comunicación",
      "Fecha de inscripción",
    ]);
    // Buyers before guests, nationals before internationals.
    expect(rows[1].slice(0, 14)).toEqual([
      "Comprador",
      "Nacional",
      "",
      "Galería Sur",
      "Ana Gómez",
      "Cédula de ciudadanía",
      "123456",
      "Medellín",
      "",
      "Calle 1 # 2-3",
      "ana@example.com",
      "+57 300 123 4567",
      "",
      "",
    ]);
    expect(rows[2].slice(0, 5)).toEqual(["Comprador", "Internacional", "", "Galería Sur", "John Doe"]);
    expect(rows[2][13]).toBe("Inglés");
    expect(rows[3].slice(0, 5)).toEqual(["Invitado", "Internacional", "Influencer", "Galería Sur", "Guest Doe"]);
    expect(rows[1][14]).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
  });
});
