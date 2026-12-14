// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  deleteNominee,
  fieldError,
  getNominee,
  isNomineeComplete,
  NOMINEES_KEY,
  nomineeRows,
  readNominees,
  sanitizePhone,
  saveNominee,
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

describe("nominees storage", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => vi.useRealTimers());

  it("starts empty and ignores a corrupt stored value", () => {
    expect(readNominees()).toEqual([]);
    window.localStorage.setItem(NOMINEES_KEY, "{not json");
    expect(readNominees()).toEqual([]);
  });

  it("saves a nominee by kind and slot with trimmed values", () => {
    expect(saveNominee("national", 2, NATIONAL)).toBe(true);
    const saved = getNominee("national", 2);
    expect(saved?.kind).toBe("national");
    expect(saved?.slot).toBe(2);
    expect(saved?.values.fullName).toBe("Ana Gómez");
    expect(saved?.values.galleryName).toBe("Galería Sur");
    expect(getNominee("national", 1)).toBeNull();
    expect(getNominee("international", 2)).toBeNull();
  });

  it("replaces the nominee of the same slot instead of duplicating it, keeping createdAt", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-01T10:00:00.000Z"));
    saveNominee("national", 1, NATIONAL);
    vi.setSystemTime(new Date("2026-12-02T10:00:00.000Z"));
    expect(saveNominee("national", 1, { ...NATIONAL, fullName: "Ana María Gómez" })).toBe(true);

    const all = readNominees();
    expect(all).toHaveLength(1);
    expect(all[0].values.fullName).toBe("Ana María Gómez");
    expect(all[0].createdAt).toBe("2026-12-01T10:00:00.000Z");
    expect(all[0].updatedAt).toBe("2026-12-02T10:00:00.000Z");
  });

  it("deletes only the nominee of the given kind and slot", () => {
    saveNominee("national", 1, NATIONAL);
    saveNominee("national", 2, NATIONAL);
    saveNominee("international", 1, INTERNATIONAL);
    expect(deleteNominee("national", 1)).toBe(true);
    expect(getNominee("national", 1)).toBeNull();
    expect(readNominees().map((n) => `${n.kind}:${n.slot}`).sort()).toEqual(["international:1", "national:2"]);
  });

  it("refuses a nominee with a missing required field or a bad email", () => {
    expect(saveNominee("national", 1, { ...NATIONAL, city: "  " })).toBe(false);
    expect(saveNominee("national", 1, { ...NATIONAL, email: "ana@" })).toBe(false);
    expect(readNominees()).toEqual([]);
  });

  it("accepts an international nominee without its optional fields", () => {
    expect(isNomineeComplete("international", INTERNATIONAL)).toBe(true);
    expect(saveNominee("international", 3, INTERNATIONAL)).toBe(true);
    expect(isNomineeComplete("international", { ...INTERNATIONAL, language: "" })).toBe(false);
    // The national form requires document and address fields.
    expect(isNomineeComplete("national", { ...NATIONAL, documentNumber: "" })).toBe(false);
  });

  it("explains why a field is invalid", () => {
    expect(fieldError("national", "fullName", "  ")).toBe("Completa este campo");
    expect(fieldError("national", "email", "ana.example.com")).toBe("Ingresa un correo válido");
    expect(fieldError("national", "email", "ana@example.com")).toBeNull();
    expect(fieldError("international", "address", "")).toBeNull();
  });

  it("keeps only digits and phone punctuation", () => {
    expect(sanitizePhone("+57 (300) 123-45.67 ext abc")).toBe("+57 (300) 123-45.67  ");
  });

  it("suggests the gallery name of another saved nominee", () => {
    expect(suggestedGalleryName()).toBe("");
    saveNominee("international", 1, { ...INTERNATIONAL, galleryName: "Galería Norte" });
    expect(suggestedGalleryName()).toBe("Galería Norte");
  });

  it("turns nominees into spreadsheet rows with every field", () => {
    saveNominee("international", 2, INTERNATIONAL);
    saveNominee("national", 1, NATIONAL);
    const rows = nomineeRows(readNominees());

    expect(rows[0]).toEqual([
      "Tipo",
      "Invitado",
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
    // Nationals first, then by slot.
    expect(rows[1].slice(0, 13)).toEqual([
      "Nacional",
      "Invitado 1",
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
    expect(rows[2].slice(0, 4)).toEqual(["Internacional", "Invitado 2", "Galería Sur", "John Doe"]);
    expect(rows[2][12]).toBe("Inglés");
    expect(rows[1][13]).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
  });
});
