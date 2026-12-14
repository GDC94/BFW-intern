// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/app/shared/ToastProvider";
import type { RegistrationScope } from "@/lib/inscriptions/fields";
import { getRegistration, listRegistrations, readRegistrations, saveRegistration } from "@/lib/inscriptions/storage";

import { RegistrationForm } from "./RegistrationForm";

const replace = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ replace }) }));

// MotionSelect measures its panel with ResizeObserver, which jsdom lacks.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const BUYER_NATIONAL: RegistrationScope = { category: "buyer", kind: "national" };
const BUYER_INTERNATIONAL: RegistrationScope = { category: "buyer", kind: "international" };
const SPECIAL_GUEST: RegistrationScope = { category: "specialGuest" };
const STAFF: RegistrationScope = { category: "staff" };

const renderForm = (scope: RegistrationScope = BUYER_NATIONAL, id?: string) =>
  render(
    <ToastProvider>
      <RegistrationForm scope={scope} id={id} />
    </ToastProvider>,
  );

const field = (label: string) => screen.getByLabelText(label, { exact: false }) as HTMLInputElement;
const type = (label: string, value: string) => fireEvent.change(field(label), { target: { value } });
const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
const combobox = (label: string) => screen.getByRole("combobox", { name: new RegExp(label.replace(/[()]/g, "\\$&")) });
const choose = (label: string, option: string) => {
  fireEvent.click(combobox(label));
  fireEvent.click(screen.getByRole("option", { name: option }));
};
const group = (label: string) => screen.getByRole("group", { name: label });
const check = (groupLabel: string, option: string) =>
  fireEvent.click(within(group(groupLabel)).getByRole("checkbox", { name: option }));

const NATIONAL_VALUES = {
  accountName: "Dover Street Market",
  fullName: "Ana Gómez",
  jobTitle: "Head Buyer",
  email: "ana@example.com",
  phone: "+57 300",
  buyerRelationship: ["Tienen conversaciones en curso"],
};

const BUYER_EMAIL = "Correo electrónico (personal, no genérico)";
const BUYER_PHONE = "Número de celular (personal, no genérico)";
const INTL_PHONE = "Número de celular con código del país (personal, no genérico)";
const BUYER_RELATIONSHIP = "Su relación con este comprador";

function fillBuyerRequired(phoneLabel = BUYER_PHONE) {
  type("Nombre de la cuenta", "Dover Street Market");
  type("Nombre completo del comprador", "Ana Gómez");
  choose("Cargo", "Head Buyer");
  type(BUYER_EMAIL, "ana@example.com");
  type(phoneLabel, "+57 300 123 4567");
  check(BUYER_RELATIONSHIP, "Tienen conversaciones en curso");
}

function fillStaff(profile: string) {
  choose("Perfil de la persona", `${profile} (hasta ${profile === "Diseñador" ? 3 : 2})`);
  type("Nombre completo de la persona", "Persona Equipo");
  type("Cargo", "Productora");
  type(BUYER_EMAIL, "equipo@example.com");
  type(BUYER_PHONE, "+57 300");
}

const staff = (staffProfile: string, fullName = "Persona") => ({
  staffProfile,
  fullName,
  jobTitle: "Asistente",
  email: "persona@example.com",
  phone: "+57 300",
});

describe("RegistrationForm", () => {
  beforeEach(() => {
    window.localStorage.clear();
    replace.mockClear();
  });
  afterEach(cleanup);

  it("shows the account and buyer sections of the national buyer form", () => {
    renderForm(BUYER_NATIONAL);
    expect(screen.getByRole("heading", { name: "Nueva inscripción" })).toBeTruthy();
    expect(screen.getByText("Datos de la cuenta")).toBeTruthy();
    expect(screen.queryByText("Datos de la galería")).toBeNull();
    expect(screen.getByText("Compradores nacionales en Colombia")).toBeTruthy();
    expect(field("Nombre de la cuenta").placeholder).toBe("Ej: Dover Street Market");
    expect(field(BUYER_EMAIL)).toBeTruthy();
    expect(field(BUYER_PHONE)).toBeTruthy();
  });

  it("offers the buyer cargos in a select", () => {
    renderForm(BUYER_NATIONAL);
    fireEvent.click(combobox("Cargo"));
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Dueño/a",
      "Director/a de compras",
      "Head Buyer",
      "Comprador/a Senior",
      "Comprador/a",
      "Asistente de compras",
      "Otro",
    ]);
  });

  it("lets the buyer relationship take several options", () => {
    renderForm(BUYER_NATIONAL);
    const options = within(group(BUYER_RELATIONSHIP)).getAllByRole("checkbox");
    expect(options.map((o) => o.closest("label")?.textContent)).toEqual([
      "Ya tienen una relación comercial activa",
      "Tienen conversaciones en curso",
      "Tienen negociaciones en curso",
      "No tienen ningún tipo de relación",
    ]);
    check(BUYER_RELATIONSHIP, "Tienen conversaciones en curso");
    check(BUYER_RELATIONSHIP, "Tienen negociaciones en curso");
    expect(options.map((o) => o.getAttribute("aria-checked"))).toEqual(["false", "true", "true", "false"]);
    check(BUYER_RELATIONSHIP, "Tienen conversaciones en curso");
    expect(options.map((o) => o.getAttribute("aria-checked"))).toEqual(["false", "false", "true", "false"]);
  });

  it("enables Inscribir comprador with only the six required buyer fields", () => {
    renderForm(BUYER_NATIONAL);
    expect(button("Inscribir comprador").disabled).toBe(true);
    type("Nombre de la cuenta", "Dover Street Market");
    type("Nombre completo del comprador", "Ana Gómez");
    choose("Cargo", "Head Buyer");
    type(BUYER_EMAIL, "ana@example.com");
    type(BUYER_PHONE, "+57 300");
    expect(button("Inscribir comprador").disabled).toBe(true);
    check(BUYER_RELATIONSHIP, "Tienen conversaciones en curso");
    expect(button("Inscribir comprador").disabled).toBe(false);
    check(BUYER_RELATIONSHIP, "Tienen conversaciones en curso");
    expect(button("Inscribir comprador").disabled).toBe(true);
  });

  it("lets an international buyer register without the optional fields", () => {
    renderForm(BUYER_INTERNATIONAL);
    expect(screen.getByText("Compradores internacionales")).toBeTruthy();
    expect(button("Inscribir comprador").disabled).toBe(true);
    fillBuyerRequired(INTL_PHONE);
    expect(button("Inscribir comprador").disabled).toBe(false);
  });

  it("asks for a valid email", () => {
    renderForm(BUYER_NATIONAL);
    fillBuyerRequired();
    type(BUYER_EMAIL, "ana.example.com");
    fireEvent.blur(field(BUYER_EMAIL));
    expect(screen.getByText("Ingresa un correo válido")).toBeTruthy();
    expect(button("Inscribir comprador").disabled).toBe(true);
  });

  it("outlines a required field left empty in red, without an error text", () => {
    renderForm(BUYER_NATIONAL);
    const name = field("Nombre completo del comprador");
    expect(name.getAttribute("aria-invalid")).toBe("false");
    expect(name.className).not.toContain("border-destructive");
    fireEvent.blur(name);
    expect(name.getAttribute("aria-invalid")).toBe("true");
    expect(name.className).toContain("border-destructive");
    expect(name.getAttribute("aria-describedby")).toBeNull();
    expect(screen.queryByText("Completa este campo")).toBeNull();
  });

  it("outlines a required select left empty in red", () => {
    renderForm(BUYER_NATIONAL);
    const trigger = combobox("Cargo");
    expect(trigger.className).not.toContain("border-destructive");
    fireEvent.focusOut(trigger, { relatedTarget: null });
    expect(trigger.className).toContain("border-destructive");
    choose("Cargo", "Dueño/a");
    expect(trigger.className).not.toContain("border-destructive");
  });

  it("does not outline an optional select left empty", () => {
    renderForm(BUYER_NATIONAL);
    const trigger = combobox("Tipo de documento");
    fireEvent.focusOut(trigger, { relatedTarget: null });
    expect(trigger.className).not.toContain("border-destructive");
  });

  it("keeps letters out of the phone field", () => {
    renderForm(BUYER_NATIONAL);
    type(BUYER_PHONE, "+57 300abc");
    expect(field(BUYER_PHONE).value).toBe("+57 300");
  });

  it("registers a new entry every time, then moves to its own page read-only", () => {
    saveRegistration(BUYER_NATIONAL, NATIONAL_VALUES);
    renderForm(BUYER_NATIONAL);
    fillBuyerRequired();
    type("Dirección de residencia", "Calle 1 # 2-3");
    fireEvent.click(button("Inscribir comprador"));

    const list = listRegistrations(BUYER_NATIONAL);
    expect(list).toHaveLength(2);
    const created = list.find((r) => r.values.address === "Calle 1 # 2-3")!;
    expect(created.values.buyerRelationship).toEqual(["Tienen conversaciones en curso"]);
    expect(created.values.jobTitle).toBe("Head Buyer");
    expect(replace).toHaveBeenCalledWith(`/inscripciones/compradores/nacionales/${created.id}`);
    expect(screen.getByText("Comprador inscrito")).toBeTruthy();
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(within(group(BUYER_RELATIONSHIP)).getAllByRole("checkbox").every((c) => (c as HTMLButtonElement).disabled)).toBe(
      true,
    );
    expect(button("Editar datos del comprador")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Inscribir comprador" })).toBeNull();
  });

  it("opens a saved registration read-only, titled with its name", async () => {
    const { id } = saveRegistration(BUYER_INTERNATIONAL, {
      ...NATIONAL_VALUES,
      fullName: "john doe",
      phone: undefined,
      phoneWithCountryCode: "+34 600",
    })!;
    renderForm(BUYER_INTERNATIONAL, id);
    expect(await screen.findByRole("heading", { name: "John Doe" })).toBeTruthy();
    expect(field("Nombre completo del comprador").value).toBe("john doe");
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(within(group(BUYER_RELATIONSHIP)).getByRole("checkbox", { name: "Tienen conversaciones en curso" }).getAttribute("aria-checked")).toBe("true");
    expect(button("Editar datos del comprador")).toBeTruthy();
  });

  it("opens a saved registration straight in edit mode from the #editar link", async () => {
    window.location.hash = "#editar";
    const { id } = saveRegistration(BUYER_NATIONAL, NATIONAL_VALUES)!;
    renderForm(BUYER_NATIONAL, id);
    expect(await screen.findByRole("button", { name: "Guardar cambios" })).toBeTruthy();
    expect(field("Nombre completo del comprador").disabled).toBe(false);
    window.location.hash = "";
  });

  it("saves edits to the same registration without duplicating it", () => {
    const { id } = saveRegistration(BUYER_NATIONAL, NATIONAL_VALUES)!;
    renderForm(BUYER_NATIONAL, id);
    fireEvent.click(button("Editar datos del comprador"));

    type("Nombre completo del comprador", "");
    expect(button("Guardar cambios").disabled).toBe(true);
    type("Nombre completo del comprador", "Ana María Gómez");
    check(BUYER_RELATIONSHIP, "Ya tienen una relación comercial activa");
    fireEvent.click(button("Guardar cambios"));

    expect(readRegistrations()).toHaveLength(1);
    expect(getRegistration(BUYER_NATIONAL, id)?.values.fullName).toBe("Ana María Gómez");
    // Saved in option order, whatever the click order.
    expect(getRegistration(BUYER_NATIONAL, id)?.values.buyerRelationship).toEqual([
      "Ya tienen una relación comercial activa",
      "Tienen conversaciones en curso",
    ]);
    expect(screen.getByText("Datos del comprador actualizados")).toBeTruthy();
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(replace).not.toHaveBeenCalled();
  });

  it("restores the saved values on Cancelar", () => {
    const { id } = saveRegistration(BUYER_NATIONAL, NATIONAL_VALUES)!;
    renderForm(BUYER_NATIONAL, id);
    fireEvent.click(button("Editar datos del comprador"));
    type("Nombre completo del comprador", "Otra persona");
    fireEvent.click(button("Cancelar"));

    expect(field("Nombre completo del comprador").value).toBe("Ana Gómez");
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(getRegistration(BUYER_NATIONAL, id)?.values.fullName).toBe("Ana Gómez");
  });

  it("tells the user when the registration does not exist in this list", async () => {
    const { id } = saveRegistration(BUYER_NATIONAL, NATIONAL_VALUES)!;
    renderForm(STAFF, id);
    expect(await screen.findByText("No encontramos esta inscripción. Es posible que se haya eliminado.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Volver a la lista" }).getAttribute("href")).toBe(
      "/inscripciones/equipo-de-trabajo",
    );
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("prefills the account name of a new buyer registration from another saved one", () => {
    saveRegistration(BUYER_INTERNATIONAL, { ...NATIONAL_VALUES, accountName: "Galería Norte", phoneWithCountryCode: "+34" });
    renderForm(BUYER_NATIONAL);
    expect(field("Nombre de la cuenta").value).toBe("Galería Norte");
    expect(field("Nombre de la cuenta").disabled).toBe(false);
  });

  describe("special guest", () => {
    it("shows one form without an account section and registers the guest", () => {
      renderForm(SPECIAL_GUEST);
      expect(screen.queryByText("Datos de la cuenta")).toBeNull();
      expect(screen.queryByLabelText("Nombre de la cuenta", { exact: false })).toBeNull();
      expect(field("Perfil del invitado (pertinencia)").tagName).toBe("TEXTAREA");

      check("Tipo de invitado", "Creador de contenido");
      check("Tipo de invitado", "Periodista especializado");
      type("Nombre completo del invitado", "Laura Díaz");
      type("Perfil del invitado (pertinencia)", "Editora de moda");
      type("Página web", "https://laura.example.com");
      type("Cuenta de Instagram", "@laura");
      type(BUYER_EMAIL, "laura@example.com");
      type(INTL_PHONE, "+57 310");
      expect(button("Inscribir invitado").disabled).toBe(true);
      check("Su relación con este invitado", "Acercamientos en curso");
      expect(button("Inscribir invitado").disabled).toBe(false);
      fireEvent.click(button("Inscribir invitado"));

      const [saved] = listRegistrations(SPECIAL_GUEST);
      expect(saved.values.guestTypes).toEqual(["Creador de contenido", "Periodista especializado"]);
      expect(saved.values.guestRelationship).toEqual(["Acercamientos en curso"]);
      expect(replace).toHaveBeenCalledWith(`/inscripciones/invitados-especiales/${saved.id}`);
      expect(screen.getByText("Invitado inscrito")).toBeTruthy();
    });
  });

  describe("staff", () => {
    it("shows the profile quota next to each option and registers the person", () => {
      renderForm(STAFF);
      fireEvent.click(combobox("Perfil de la persona"));
      expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Diseñador (hasta 3)", "Servicios (hasta 2)"]);
      fireEvent.click(screen.getByRole("option", { name: "Diseñador (hasta 3)" }));
      type("Nombre completo de la persona", "Persona Equipo");
      type("Cargo", "Productora");
      type(BUYER_EMAIL, "equipo@example.com");
      type(BUYER_PHONE, "+57 300");
      fireEvent.click(button("Inscribir integrante"));

      const [saved] = listRegistrations(STAFF);
      expect(saved.values.staffProfile).toBe("Diseñador");
      expect(saved.values.jobTitle).toBe("Productora");
      expect(replace).toHaveBeenCalledWith(`/inscripciones/equipo-de-trabajo/${saved.id}`);
    });

    it("disables a profile whose quota is full", async () => {
      for (const n of [1, 2, 3]) saveRegistration(STAFF, staff("Diseñador", `D${n}`));
      renderForm(STAFF);
      fireEvent.click(combobox("Perfil de la persona"));
      expect((screen.getByRole("option", { name: "Diseñador (hasta 3)" }) as HTMLButtonElement).disabled).toBe(true);
      expect((screen.getByRole("option", { name: "Servicios (hasta 2)" }) as HTMLButtonElement).disabled).toBe(false);
    });

    it("keeps an edited person's own slot", async () => {
      const ids = [1, 2, 3].map((n) => saveRegistration(STAFF, staff("Diseñador", `D${n}`))!.id);
      renderForm(STAFF, ids[0]);
      fireEvent.click(await screen.findByRole("button", { name: "Editar datos del integrante" }));
      fireEvent.click(combobox("Perfil de la persona"));
      expect((screen.getByRole("option", { name: "Diseñador (hasta 3)" }) as HTMLButtonElement).disabled).toBe(false);
      fireEvent.click(screen.getByRole("option", { name: "Diseñador (hasta 3)" }));
      type("Nombre completo de la persona", "D1 editada");
      fireEvent.click(button("Guardar cambios"));
      expect(getRegistration(STAFF, ids[0])?.values.fullName).toBe("D1 editada");
    });

    it("refuses to save over the quota with a clear message", () => {
      saveRegistration(STAFF, staff("Servicios", "S1"));
      renderForm(STAFF);
      fillStaff("Servicios");
      // Another tab fills the last Servicios slot meanwhile.
      saveRegistration(STAFF, staff("Servicios", "S2"));
      fireEvent.click(button("Inscribir integrante"));
      expect(screen.getByText("Ya completaste los cupos de Servicios (2)")).toBeTruthy();
      expect(listRegistrations(STAFF)).toHaveLength(2);
      expect(replace).not.toHaveBeenCalled();
    });
  });
});
