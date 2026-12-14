// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/app/shared/ToastProvider";
import type { RegistrationScope } from "@/lib/inscriptions/fields";
import { getRegistration, readRegistrations, saveRegistration } from "@/lib/inscriptions/storage";

import { RegistrationList } from "./RegistrationList";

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

const NATIONAL = {
  accountName: "Dover Street Market",
  fullName: "gERMAN   derbes",
  jobTitle: "Head Buyer",
  email: "german@example.com",
  phone: "+57 300",
  buyerRelationship: ["Tienen conversaciones en curso"],
};

const staff = (staffProfile: string, fullName: string) => ({
  staffProfile,
  fullName,
  jobTitle: "Asistente",
  email: "persona@example.com",
  phone: "+57 300",
});

const renderList = (scope: RegistrationScope) =>
  render(
    <ToastProvider>
      <RegistrationList scope={scope} />
    </ToastProvider>,
  );
const LIST = { name: "Inscripciones registradas" };
const cards = () => within(screen.getByRole("list", LIST)).getAllByRole("listitem");

describe("RegistrationList", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it("offers Agregar una nueva inscripción, pointing to the new registration form", () => {
    renderList(BUYER_INTERNATIONAL);
    expect(screen.getByRole("link", { name: "Agregar una nueva inscripción" }).getAttribute("href")).toBe(
      "/inscripciones/compradores/internacionales/nueva",
    );
  });

  it("points the special guest and staff add buttons to their single forms", () => {
    renderList(SPECIAL_GUEST);
    expect(screen.getByRole("link", { name: "Agregar una nueva inscripción" }).getAttribute("href")).toBe(
      "/inscripciones/invitados-especiales/nueva",
    );
    cleanup();
    renderList(STAFF);
    expect(screen.getByRole("link", { name: "Agregar una nueva inscripción" }).getAttribute("href")).toBe(
      "/inscripciones/equipo-de-trabajo/nueva",
    );
  });

  it("shows an empty state when the list has no registrations", async () => {
    renderList(BUYER_NATIONAL);
    expect(await screen.findByText("Todavía no hay inscripciones en esta lista.")).toBeTruthy();
    expect(screen.queryByRole("list", LIST)).toBeNull();
  });

  it("has no limit for buyers: lists every saved registration as a card linking to its own page", async () => {
    const ids = [1, 2, 3, 4, 5].map((n) => saveRegistration(BUYER_NATIONAL, { ...NATIONAL, fullName: `Persona ${n}` })!.id);
    renderList(BUYER_NATIONAL);
    expect(await screen.findByText("Persona 5")).toBeTruthy();
    expect(cards()).toHaveLength(5);
    const links = screen.getAllByRole("link", { name: /^Persona \d$/ });
    expect(links.map((l) => l.getAttribute("href"))).toEqual(ids.map((id) => `/inscripciones/compradores/nacionales/${id}`));
    expect(screen.queryByText("Todavía no hay inscripciones en esta lista.")).toBeNull();
  });

  it("titles a card with the name capitalized and a white Inscrito tag", async () => {
    saveRegistration(BUYER_NATIONAL, NATIONAL);
    renderList(BUYER_NATIONAL);
    expect(await screen.findByRole("link", { name: "German Derbes" })).toBeTruthy();
    const tag = within(cards()[0]).getByText("Inscrito");
    expect(tag.className).toContain("bg-white");
    expect(tag.className).toContain("text-black");
  });

  it("falls back to Inscripción N when a registration has no name", async () => {
    saveRegistration(BUYER_NATIONAL, NATIONAL);
    const stored = readRegistrations();
    stored[0].values.fullName = "";
    window.localStorage.setItem("bfw:registrations:v1", JSON.stringify(stored));
    renderList(BUYER_NATIONAL);
    expect(await screen.findByRole("link", { name: "Inscripción 1" })).toBeTruthy();
  });

  it("summarizes each card: the buyer's cargo, the guest types, the staff profile", async () => {
    saveRegistration(BUYER_NATIONAL, NATIONAL);
    renderList(BUYER_NATIONAL);
    expect(await within(await screen.findByRole("list", LIST)).findByText(/Head Buyer · german@example.com/)).toBeTruthy();
    cleanup();

    saveRegistration(SPECIAL_GUEST, {
      guestTypes: ["Creador de contenido", "Líder de opinión"],
      fullName: "Laura Díaz",
      guestProfile: "Editora",
      website: "https://laura.example.com",
      instagram: "@laura",
      email: "laura@example.com",
      phoneWithCountryCode: "+57 310",
      guestRelationship: ["Acercamientos en curso"],
    });
    renderList(SPECIAL_GUEST);
    expect(await within(await screen.findByRole("list", LIST)).findByText(/Creador de contenido, Líder de opinión/)).toBeTruthy();
    cleanup();

    saveRegistration(STAFF, staff("Servicios", "Persona S"));
    renderList(STAFF);
    expect(await within(await screen.findByRole("list", LIST)).findByText(/Servicios/)).toBeTruthy();
  });

  it("disables Agregar una nueva inscripción once every staff quota is full, and explains why", async () => {
    for (const n of [1, 2, 3]) saveRegistration(STAFF, staff("Diseñador", `D${n}`));
    saveRegistration(STAFF, staff("Servicios", "S1"));
    renderList(STAFF);
    expect(await screen.findByRole("link", { name: "Agregar una nueva inscripción" })).toBeTruthy();
    cleanup();

    saveRegistration(STAFF, staff("Servicios", "S2"));
    renderList(STAFF);
    const add = (await screen.findByRole("button", { name: "Agregar una nueva inscripción" })) as HTMLButtonElement;
    expect(add.disabled).toBe(true);
    expect(screen.queryByRole("link", { name: "Agregar una nueva inscripción" })).toBeNull();
    expect(screen.getByText("Ya completaste todos los cupos: Diseñador (3) y Servicios (2).")).toBeTruthy();
  });

  it("edits a registration straight from the card", async () => {
    const { id } = saveRegistration(BUYER_NATIONAL, NATIONAL)!;
    renderList(BUYER_NATIONAL);
    const edit = await screen.findByRole("link", { name: "Editar German Derbes" });
    expect(edit.getAttribute("href")).toBe(`/inscripciones/compradores/nacionales/${id}#editar`);
  });

  it("asks for confirmation before deleting, and keeps the registration on Cancelar", async () => {
    const { id } = saveRegistration(BUYER_NATIONAL, NATIONAL)!;
    renderList(BUYER_NATIONAL);
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar German Derbes" }));
    expect(await screen.findByText("¿Eliminar esta inscripción?")).toBeTruthy();
    expect(getRegistration(BUYER_NATIONAL, id)).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(getRegistration(BUYER_NATIONAL, id)).not.toBeNull();
    expect(screen.getByRole("link", { name: "German Derbes" })).toBeTruthy();
  });

  it("deletes the registration once confirmed and removes its card", async () => {
    const { id } = saveRegistration(BUYER_NATIONAL, NATIONAL)!;
    saveRegistration(BUYER_NATIONAL, { ...NATIONAL, fullName: "Otra Persona" });
    renderList(BUYER_NATIONAL);
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar German Derbes" }));
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar" }));
    expect(getRegistration(BUYER_NATIONAL, id)).toBeNull();
    expect(screen.queryByRole("link", { name: "German Derbes" })).toBeNull();
    expect(cards()).toHaveLength(1);
    expect(await screen.findByText("Inscripción eliminada")).toBeTruthy();
  });

  it("frees a staff slot when a person is deleted", async () => {
    for (const n of [1, 2, 3]) saveRegistration(STAFF, staff("Diseñador", `D${n}`));
    saveRegistration(STAFF, staff("Servicios", "S1"));
    saveRegistration(STAFF, staff("Servicios", "S2"));
    renderList(STAFF);
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar S2" }));
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar" }));
    expect(await screen.findByRole("link", { name: "Agregar una nueva inscripción" })).toBeTruthy();
  });

  it("does not show registrations of another kind or category", async () => {
    saveRegistration(BUYER_INTERNATIONAL, { ...NATIONAL, fullName: "John Doe", phoneWithCountryCode: "+34 600" });
    saveRegistration(STAFF, staff("Servicios", "Persona Equipo"));
    saveRegistration(BUYER_NATIONAL, { ...NATIONAL, fullName: "Comprador Nacional" });
    renderList(BUYER_NATIONAL);
    expect(await screen.findByRole("link", { name: "Comprador Nacional" })).toBeTruthy();
    expect(cards()).toHaveLength(1);
    expect(screen.queryByText("John Doe")).toBeNull();
    expect(screen.queryByText("Persona Equipo")).toBeNull();
  });
});
