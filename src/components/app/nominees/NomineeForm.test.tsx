// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/app/shared/ToastProvider";
import type { NomineeKind, NomineeSlot } from "@/lib/nominees/fields";
import { getNominee, readNominees, saveNominee } from "@/lib/nominees/storage";

import { NomineeForm } from "./NomineeForm";

// MotionSelect measures its panel with ResizeObserver, which jsdom lacks.
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const renderForm = (kind: NomineeKind = "national", slot: NomineeSlot = 1) =>
  render(
    <ToastProvider>
      <NomineeForm kind={kind} slot={slot} />
    </ToastProvider>,
  );

const field = (label: string) => screen.getByLabelText(label, { exact: false }) as HTMLInputElement;
const type = (label: string, value: string) => fireEvent.change(field(label), { target: { value } });
const button = (name: string) => screen.getByRole("button", { name }) as HTMLButtonElement;
const choose = (label: string, option: string) => {
  fireEvent.click(screen.getByRole("combobox", { name: new RegExp(label) }));
  fireEvent.click(screen.getByRole("option", { name: option }));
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

describe("NomineeForm", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it("shows both sections of the national form", () => {
    renderForm("national");
    expect(screen.getByText("Datos de la galería")).toBeTruthy();
    expect(screen.getByText("Compradores nacionales en Colombia")).toBeTruthy();
  });

  it("keeps Inscribir invitado disabled until every national required field is valid", () => {
    renderForm("national");
    expect(button("Inscribir invitado").disabled).toBe(true);
    fillNational();
    expect(button("Inscribir invitado").disabled).toBe(false);
    type("Dirección de residencia", "   ");
    expect(button("Inscribir invitado").disabled).toBe(true);
  });

  it("lets an international nominee register without the optional fields", () => {
    renderForm("international");
    expect(screen.getByText("Compradores internacionales")).toBeTruthy();
    expect(button("Inscribir invitado").disabled).toBe(true);
    fillInternationalRequired();
    expect(button("Inscribir invitado").disabled).toBe(false);
  });

  it("asks for a valid email", () => {
    renderForm("national");
    fillNational();
    type("Correo electrónico", "ana.example.com");
    fireEvent.blur(field("Correo electrónico"));
    expect(screen.getByText("Ingresa un correo válido")).toBeTruthy();
    expect(button("Inscribir invitado").disabled).toBe(true);
  });

  it("opens a registered nominee straight in edit mode from the #editar link", async () => {
    window.location.hash = "#editar";
    saveNominee("national", 1, {
      galleryName: "Galería Sur",
      fullName: "Ana Gómez",
      documentType: "Pasaporte",
      documentNumber: "AB123",
      city: "Medellín",
      address: "Calle 1",
      email: "ana@example.com",
      phone: "+57 300",
    });
    renderForm("national");
    expect(await screen.findByRole("button", { name: "Guardar cambios" })).toBeTruthy();
    expect(field("Nombre completo del comprador").disabled).toBe(false);
    window.location.hash = "";
  });

  it("outlines a required field left empty in red, without an error text", () => {
    renderForm("national");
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
    renderForm("national");
    const trigger = screen.getByRole("combobox", { name: /Tipo de documento/ });
    expect(trigger.className).not.toContain("border-destructive");
    fireEvent.focusOut(trigger, { relatedTarget: null });
    expect(trigger.className).toContain("border-destructive");
    choose("Tipo de documento", "Pasaporte");
    expect(trigger.className).not.toContain("border-destructive");
  });

  it("does not outline an optional international select left empty", () => {
    renderForm("international");
    const trigger = screen.getByRole("combobox", { name: /Tipo de documento/ });
    fireEvent.focusOut(trigger, { relatedTarget: null });
    expect(trigger.className).not.toContain("border-destructive");
  });

  it("keeps letters out of the phone field", () => {
    renderForm("national");
    type("Número de celular", "+57 300abc");
    expect(field("Número de celular").value).toBe("+57 300");
  });

  it("registers the nominee, then shows it read-only with Editar datos del invitado", () => {
    renderForm("national", 2);
    fillNational();
    fireEvent.click(button("Inscribir invitado"));

    expect(getNominee("national", 2)?.values.fullName).toBe("Ana Gómez");
    expect(screen.getByText("Invitado inscrito")).toBeTruthy();
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(field("Nombre completo del comprador").value).toBe("Ana Gómez");
    expect(button("Editar datos del invitado")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Inscribir invitado" })).toBeNull();
  });

  it("opens a registered slot read-only", () => {
    saveNominee("international", 1, {
      galleryName: "Galería Sur",
      fullName: "John Doe",
      countryCity: "España, Madrid",
      email: "john@example.com",
      phoneWithCountryCode: "+34 600",
      language: "Inglés",
    });
    renderForm("international", 1);
    expect(field("Nombre completo del comprador").value).toBe("John Doe");
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(button("Editar datos del invitado")).toBeTruthy();
  });

  it("saves edits to the same slot without duplicating it", () => {
    renderForm("national", 1);
    fillNational();
    fireEvent.click(button("Inscribir invitado"));
    fireEvent.click(button("Editar datos del invitado"));

    expect(field("Nombre completo del comprador").disabled).toBe(false);
    type("Nombre completo del comprador", "");
    expect(button("Guardar cambios").disabled).toBe(true);
    type("Nombre completo del comprador", "Ana María Gómez");
    fireEvent.click(button("Guardar cambios"));

    expect(readNominees()).toHaveLength(1);
    expect(getNominee("national", 1)?.values.fullName).toBe("Ana María Gómez");
    expect(screen.getByText("Datos del invitado actualizados")).toBeTruthy();
    expect(field("Nombre completo del comprador").disabled).toBe(true);
  });

  it("restores the saved values on Cancelar", () => {
    renderForm("national", 1);
    fillNational();
    fireEvent.click(button("Inscribir invitado"));
    fireEvent.click(button("Editar datos del invitado"));
    type("Nombre completo del comprador", "Otra persona");
    fireEvent.click(button("Cancelar"));

    expect(field("Nombre completo del comprador").value).toBe("Ana Gómez");
    expect(field("Nombre completo del comprador").disabled).toBe(true);
    expect(getNominee("national", 1)?.values.fullName).toBe("Ana Gómez");
  });

  it("prefills the gallery name of a new slot from another saved nominee", () => {
    saveNominee("international", 1, {
      galleryName: "Galería Norte",
      fullName: "John Doe",
      countryCity: "España, Madrid",
      email: "john@example.com",
      phoneWithCountryCode: "+34 600",
      language: "Español",
    });
    renderForm("national", 3);
    expect(field("Nombre de la galería").value).toBe("Galería Norte");
    expect(field("Nombre de la galería").disabled).toBe(false);
  });
});
