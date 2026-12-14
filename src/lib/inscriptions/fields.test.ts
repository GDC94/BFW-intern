import { describe, expect, it } from "vitest";

import {
  inscriptionStaticParams,
  listPath,
  newRegistrationPath,
  parseInscriptionPath,
  registrationFields,
  registrationPath,
  registrationSections,
  STAFF_PROFILE_QUOTAS,
} from "./fields";

const labels = (scope: Parameters<typeof registrationFields>[0]) => registrationFields(scope).map((f) => f.label);
const required = (scope: Parameters<typeof registrationFields>[0]) =>
  registrationFields(scope)
    .filter((f) => f.required)
    .map((f) => f.label);

describe("registration forms", () => {
  it("renames the buyer account section and adds cargo and relationship", () => {
    for (const kind of ["national", "international"] as const) {
      const sections = registrationSections({ category: "buyer", kind });
      expect(sections[0].label).toBe("Datos de la cuenta");
      expect(sections[0].fields).toMatchObject([
        { name: "accountName", label: "Nombre de la cuenta", placeholder: "Ej: Dover Street Market", required: true },
      ]);
      const fields = registrationFields({ category: "buyer", kind });
      expect(fields.find((f) => f.name === "jobTitle")).toMatchObject({
        label: "Cargo",
        input: "select",
        required: true,
        options: [
          "Dueño/a",
          "Director/a de compras",
          "Head Buyer",
          "Comprador/a Senior",
          "Comprador/a",
          "Asistente de compras",
          "Otro",
        ],
      });
      expect(fields.find((f) => f.name === "buyerRelationship")).toMatchObject({
        label: "Su relación con este comprador",
        input: "multiselect",
        required: true,
        options: [
          "Ya tienen una relación comercial activa",
          "Tienen conversaciones en curso",
          "Tienen negociaciones en curso",
          "No tienen ningún tipo de relación",
        ],
      });
    }
  });

  it("marks only the six S9 buyer fields as required, with the personal email and phone labels", () => {
    expect(required({ category: "buyer", kind: "national" })).toEqual([
      "Nombre de la cuenta",
      "Nombre completo del comprador",
      "Cargo",
      "Correo electrónico (personal, no genérico)",
      "Número de celular (personal, no genérico)",
      "Su relación con este comprador",
    ]);
    expect(required({ category: "buyer", kind: "international" })).toEqual([
      "Nombre de la cuenta",
      "Nombre completo del comprador",
      "Cargo",
      "Correo electrónico (personal, no genérico)",
      "Número de celular con código del país (personal, no genérico)",
      "Su relación con este comprador",
    ]);
  });

  it("builds the special guest form in the S10 order, without an account section", () => {
    const scope = { category: "specialGuest" } as const;
    expect(registrationSections(scope).map((s) => s.label)).not.toContain("Datos de la cuenta");
    expect(labels(scope)).toEqual([
      "Tipo de invitado",
      "Nombre completo del invitado",
      "Perfil del invitado (pertinencia)",
      "Página web",
      "Cuenta de Instagram",
      "Tipo de documento",
      "Número de documento",
      "País y ciudad de residencia",
      "Dirección de residencia",
      "Correo electrónico (personal, no genérico)",
      "Número de celular con código del país (personal, no genérico)",
      "Idioma preferido para la comunicación",
      "Su relación con este invitado",
    ]);
    expect(required(scope)).toEqual([
      "Tipo de invitado",
      "Nombre completo del invitado",
      "Perfil del invitado (pertinencia)",
      "Página web",
      "Cuenta de Instagram",
      "Correo electrónico (personal, no genérico)",
      "Número de celular con código del país (personal, no genérico)",
      "Su relación con este invitado",
    ]);
    const fields = registrationFields(scope);
    expect(fields.find((f) => f.name === "guestTypes")).toMatchObject({
      input: "multiselect",
      options: ["Creador de contenido", "Líder de opinión", "Periodista especializado", "Consumidor de moda especializado"],
    });
    expect(fields.find((f) => f.name === "guestProfile")?.input).toBe("textarea");
    expect(fields.find((f) => f.name === "guestRelationship")).toMatchObject({
      input: "multiselect",
      options: ["Tiene una relación activa con su marca", "Acercamientos en curso", "No tienen ningún tipo de relación"],
    });
  });

  it("builds the staff form in the S11 order with the profile quotas", () => {
    const scope = { category: "staff" } as const;
    expect(labels(scope)).toEqual([
      "Perfil de la persona",
      "Nombre completo de la persona",
      "Cargo",
      "Tipo de documento",
      "Número de documento",
      "País y ciudad de residencia",
      "Dirección de residencia",
      "Correo electrónico (personal, no genérico)",
      "Número de celular (personal, no genérico)",
    ]);
    expect(required(scope)).toEqual([
      "Perfil de la persona",
      "Nombre completo de la persona",
      "Cargo",
      "Correo electrónico (personal, no genérico)",
      "Número de celular (personal, no genérico)",
    ]);
    expect(STAFF_PROFILE_QUOTAS).toEqual({ Diseñador: 3, Servicios: 2 });
    expect(registrationFields(scope)[0]).toMatchObject({ input: "select", options: ["Diseñador", "Servicios"] });
    expect(registrationFields(scope).find((f) => f.name === "jobTitle")?.input).toBe("text");
  });

  it("has no form for an unknown scope", () => {
    expect(registrationFields({ category: "staff", kind: "national" })).toEqual([]);
    expect(registrationFields({ category: "buyer" })).toEqual([]);
  });
});

describe("inscription routes", () => {
  it("nests buyers under a kind and keeps single-form categories one level up", () => {
    expect(listPath({ category: "buyer", kind: "international" })).toBe("/inscripciones/compradores/internacionales");
    expect(newRegistrationPath({ category: "buyer", kind: "national" })).toBe("/inscripciones/compradores/nacionales/nueva");
    expect(listPath({ category: "specialGuest" })).toBe("/inscripciones/invitados-especiales");
    expect(newRegistrationPath({ category: "staff" })).toBe("/inscripciones/equipo-de-trabajo/nueva");
    expect(registrationPath({ category: "staff" }, "abc")).toBe("/inscripciones/equipo-de-trabajo/abc");
  });

  it("resolves every path to its page, and unknown ones to null", () => {
    expect(parseInscriptionPath(["compradores"])).toEqual({ view: "choice", category: "buyer" });
    expect(parseInscriptionPath(["compradores", "nacionales"])).toEqual({
      view: "list",
      scope: { category: "buyer", kind: "national" },
    });
    expect(parseInscriptionPath(["compradores", "internacionales", "nueva"])).toEqual({
      view: "form",
      scope: { category: "buyer", kind: "international" },
    });
    expect(parseInscriptionPath(["compradores", "nacionales", "abc"])).toEqual({
      view: "form",
      scope: { category: "buyer", kind: "national" },
      id: "abc",
    });
    expect(parseInscriptionPath(["equipo-de-trabajo"])).toEqual({ view: "list", scope: { category: "staff" } });
    expect(parseInscriptionPath(["equipo-de-trabajo", "nueva"])).toEqual({ view: "form", scope: { category: "staff" } });
    expect(parseInscriptionPath(["invitados-especiales", "abc"])).toEqual({
      view: "form",
      scope: { category: "specialGuest" },
      id: "abc",
    });

    for (const path of [
      [],
      ["invitados"],
      ["invitados", "nacionales"],
      ["compradores", "otros"],
      ["compradores", "nacionales", "abc", "x"],
      ["equipo-de-trabajo", "abc", "x"],
    ]) {
      expect(parseInscriptionPath(path)).toBeNull();
    }
  });

  it("prerenders every choice, list and new-registration page", () => {
    expect(inscriptionStaticParams().map((p) => p.path.join("/"))).toEqual([
      "compradores",
      "compradores/nacionales",
      "compradores/nacionales/nueva",
      "compradores/internacionales",
      "compradores/internacionales/nueva",
      "invitados-especiales",
      "invitados-especiales/nueva",
      "equipo-de-trabajo",
      "equipo-de-trabajo/nueva",
    ]);
  });
});
