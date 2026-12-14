// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/app/shared/ToastProvider";
import type { RegistrationCategory, RegistrationKind } from "@/lib/inscriptions/fields";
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

const renderForm = (category: RegistrationCategory = "buyer", kind: RegistrationKind = "national", id?: string) =>
  render(
    <ToastProvider>
      <RegistrationForm category={category} kind={kind} id={id} />
    </ToastProvider>,
  );

const field = (label: string) => screen.getByLabelText(label, { exact: false }) as HTMLInputElement;
const type = (label: string, value: string) => fireEvent.change(field(label), { target: { value } });
const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
const choose = (label: string, option: string) => {
  fireEvent.click(screen.getByRole("combobox", { name: new RegExp(label) }));
  fireEvent.click(screen.getByRole("option", { name: option }));
};

const NATIONAL_VALUES = {
  galleryName: "Galería Sur",
  fullName: "Ana Gómez",
  documentType: "Pasaporte",
  documentNumber: "AB123",
  city: "Medellín",
  address: "Calle 1",
  email: "ana@example.com",
  phone: "+57 300",
};

function fillNational() {
  type("Nombre de la galería", "Galería Sur");
  type("Nombre completo del comprador", "Ana Gómez");
  choose("Tipo de documento", "Pasaporte");
  type("Número de documento", "AB123");
  type("Ciudad de residencia", "Medellín");
  type("Dirección de residencia", "Calle 1 # 2-3");
  type("Correo electrónico", "ana@example.com");
  type("Número de celular", "+57 300 123 4567");
}

function fillInternationalRequired() {
  type("Nombre de la galería", "Galería Sur");
  type("Nombre completo del comprador", "John Doe");
  type("País y ciudad de residencia", "España, Madrid");
  type("Correo electrónico", "john@example.com");
  type("Número de celular con código del país", "+34 600 000 000");
  choose("Idioma preferido para la comunicación", "Inglés");
}

describe("RegistrationForm", () => {
  beforeEach(() => {
    window.localStorage.clear();
    replace.mockClear();
  });
  afterEach(cleanup);

  it("shows both sections of the national buyer form, without a guest type", () => {
    renderForm("buyer", "national");
    expect(screen.getByRole("heading", { name: "Nueva inscripción" })).toBeTruthy();
    expect(screen.getByText("Datos de la galería")).toBeTruthy();
    expect(screen.getByText("Compradores nacionales en Colombia")).toBeTruthy();
    expect(screen.queryByRole("combobox", { name: /Tipo de invitado/ })).toBeNull();
  });

  it("asks guests for a required Tipo de invitado with the tentative options", () => {
    renderForm("guest", "national");
    const trigger = screen.getByRole("combobox", { name: /Tipo de invitado/ });
    fireEvent.click(trigger);
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Speaker", "Influencer", "Medios", "Otro"]);
    fireEvent.click(screen.getByRole("option", { name: "Speaker" }));

    fillNational();
    expect(button("Inscribir invitado").disabled).toBe(false);
  });

  it("keeps Inscribir invitado disabled until the guest type is chosen", () => {
    renderForm("guest", "national");
    fillNational();
    expect(button("Inscribir invitado").disabled).toBe(true);
    choose("Tipo de invitado", "Medios");
    expect(button("Inscribir invitado").disabled).toBe(false);
  });

  it("keeps Inscribir comprador disabled until every national required field is valid", () => {
    renderForm("buyer", "national");
    expect(button("Inscribir comprador").disabled).toBe(true);
    fillNational();
    expect(button("Inscribir comprador").disabled).toBe(false);
    type("Dirección de residencia", "   ");
    expect(button("Inscribir comprador").disabled).toBe(true);
  });

  it("lets an international buyer register without the optional fields", () => {
    renderForm("buyer", "international");
    expect(screen.getByText("Compradores internacionales")).toBeTruthy();
    expect(button("Inscribir comprador").disabled).toBe(true);
    fillInternationalRequired();
    expect(button("Inscribir comprador").disabled).toBe(false);
  });

  it("asks for a valid email", () => {
    renderForm("buyer", "national");
    fillNational();
    type("Correo electrónico", "ana.example.com");
    fireEvent.blur(field("Correo electrónico"));
    expect(screen.getByText("Ingresa un correo válido")).toBeTruthy();
    expect(button("Inscribir comprador").disabled).toBe(true);
  });

  it("outlines a required field left empty in red, without an error text", () => {
    renderForm("buyer", "national");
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
    renderForm("buyer", "national");
    const trigger = screen.getByRole("combobox", { name: /Tipo de documento/ });
    expect(trigger.className).not.toContain("border-destructive");
    fireEvent.focusOut(trigger, { relatedTarget: null });
    expect(trigger.className).toContain("border-destructive");
    choose("Tipo de documento", "Pasaporte");
    expect(trigger.className).not.toContain("border-destructive");
  });

  it("does not outline an optional international select left empty", () => {
    renderForm("buyer", "international");
    const trigger = screen.getByRole("combobox", { name: /Tipo de documento/ });
    fireEvent.focusOut(trigger, { relatedTarget: null });
    expect(trigger.className).not.toContain("border-destructive");
  });

  it("keeps letters out of the phone field", () => {
    renderForm("buyer", "national");
    type("Número de celular", "+57 300abc");
    expect(field("Número de celular").value).toBe("+57 300");
  });

  it("registers a new entry every time, then moves to its own page read-only", () => {
    saveRegistration("buyer", "national", NATIONAL_VALUES);
    renderForm("buyer", "national");
    fillNational();
    fireEvent.click(button("Inscribir comprador"));

    const list = listRegistrations("buyer", "national");
    expect(list).toHaveLength(2);
    const created = list.find((r) => r.values.address === "Calle 1 # 2-3")!;
    expect(replace).toHaveBeenCalledWith(`/inscripciones/compradores/nacionales/${created.id}`);
    expect(screen.getByText("Comprador inscrito")).toBeTruthy();
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(button("Editar datos del comprador")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Inscribir comprador" })).toBeNull();
  });

  it("opens a saved registration read-only, titled with its name", async () => {
    const { id } = saveRegistration("buyer", "international", {
      galleryName: "Galería Sur",
      fullName: "john doe",
      countryCity: "España, Madrid",
      email: "john@example.com",
      phoneWithCountryCode: "+34 600",
      language: "Inglés",
    })!;
    renderForm("buyer", "international", id);
    expect(await screen.findByRole("heading", { name: "John Doe" })).toBeTruthy();
    expect(field("Nombre completo del comprador").value).toBe("john doe");
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(button("Editar datos del comprador")).toBeTruthy();
  });

  it("opens a saved registration straight in edit mode from the #editar link", async () => {
    window.location.hash = "#editar";
    const { id } = saveRegistration("buyer", "national", NATIONAL_VALUES)!;
    renderForm("buyer", "national", id);
    expect(await screen.findByRole("button", { name: "Guardar cambios" })).toBeTruthy();
    expect(field("Nombre completo del comprador").disabled).toBe(false);
    window.location.hash = "";
  });

  it("saves edits to the same registration without duplicating it", () => {
    const { id } = saveRegistration("guest", "national", { ...NATIONAL_VALUES, guestType: "Otro" })!;
    renderForm("guest", "national", id);
    fireEvent.click(button("Editar datos del invitado"));

    expect(field("Nombre completo del comprador").disabled).toBe(false);
    type("Nombre completo del comprador", "");
    expect(button("Guardar cambios").disabled).toBe(true);
    type("Nombre completo del comprador", "Ana María Gómez");
    fireEvent.click(button("Guardar cambios"));

    expect(readRegistrations()).toHaveLength(1);
    expect(getRegistration("guest", "national", id)?.values.fullName).toBe("Ana María Gómez");
    expect(getRegistration("guest", "national", id)?.values.guestType).toBe("Otro");
    expect(screen.getByText("Datos del invitado actualizados")).toBeTruthy();
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(replace).not.toHaveBeenCalled();
  });

  it("restores the saved values on Cancelar", () => {
    const { id } = saveRegistration("buyer", "national", NATIONAL_VALUES)!;
    renderForm("buyer", "national", id);
    fireEvent.click(button("Editar datos del comprador"));
    type("Nombre completo del comprador", "Otra persona");
    fireEvent.click(button("Cancelar"));

    expect(field("Nombre completo del comprador").value).toBe("Ana Gómez");
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(getRegistration("buyer", "national", id)?.values.fullName).toBe("Ana Gómez");
  });

  it("tells the user when the registration does not exist in this list", async () => {
    const { id } = saveRegistration("buyer", "national", NATIONAL_VALUES)!;
    renderForm("guest", "national", id);
    expect(await screen.findByText("No encontramos esta inscripción. Es posible que se haya eliminado.")).toBeTruthy();
    expect(screen.getByRole("link", { name: "Volver a la lista" }).getAttribute("href")).toBe(
      "/inscripciones/invitados/nacionales",
    );
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("prefills the gallery name of a new registration from another saved one", () => {
    saveRegistration("buyer", "international", {
      galleryName: "Galería Norte",
      fullName: "John Doe",
      countryCity: "España, Madrid",
      email: "john@example.com",
      phoneWithCountryCode: "+34 600",
      language: "Español",
    });
    renderForm("guest", "national");
    expect(field("Nombre de la galería").value).toBe("Galería Norte");
    expect(field("Nombre de la galería").disabled).toBe(false);
  });
});
