// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/app/shared/ToastProvider";
import type { RegistrationCategory, RegistrationKind } from "@/lib/inscriptions/fields";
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

const NATIONAL = {
  galleryName: "Galería Sur",
  fullName: "gERMAN   derbes",
  documentType: "Pasaporte",
  documentNumber: "AB123",
  city: "Medellín",
  address: "Calle 1",
  email: "german@example.com",
  phone: "+57 300",
};

const renderList = (category: RegistrationCategory, kind: RegistrationKind) =>
  render(
    <ToastProvider>
      <RegistrationList category={category} kind={kind} />
    </ToastProvider>,
  );
const LIST = { name: "Inscripciones registradas" };
const cards = () => within(screen.getByRole("list", LIST)).getAllByRole("listitem");

describe("RegistrationList", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it("offers Agregar una nueva inscripción, pointing to the new registration form", () => {
    renderList("buyer", "international");
    expect(screen.getByRole("link", { name: "Agregar una nueva inscripción" }).getAttribute("href")).toBe(
      "/inscripciones/compradores/internacionales/nueva",
    );
  });

  it("points the guest list's add button to the guest form", () => {
    renderList("guest", "national");
    expect(screen.getByRole("link", { name: "Agregar una nueva inscripción" }).getAttribute("href")).toBe(
      "/inscripciones/invitados/nacionales/nueva",
    );
  });

  it("shows an empty state when the list has no registrations", async () => {
    renderList("buyer", "national");
    expect(await screen.findByText("Todavía no hay inscripciones en esta lista.")).toBeTruthy();
    expect(screen.queryByRole("list", LIST)).toBeNull();
  });

  it("has no limit: lists every saved registration as a card linking to its own page", async () => {
    const ids = [1, 2, 3, 4, 5].map((n) => saveRegistration("buyer", "national", { ...NATIONAL, fullName: `Persona ${n}` })!.id);
    renderList("buyer", "national");
    expect(await screen.findByText("Persona 5")).toBeTruthy();
    expect(cards()).toHaveLength(5);
    const links = screen.getAllByRole("link", { name: /^Persona \d$/ });
    expect(links.map((l) => l.getAttribute("href"))).toEqual(
      ids.map((id) => `/inscripciones/compradores/nacionales/${id}`),
    );
    expect(screen.queryByText("Todavía no hay inscripciones en esta lista.")).toBeNull();
  });

  it("titles a card with the name capitalized and a white Inscrito tag", async () => {
    saveRegistration("buyer", "national", NATIONAL);
    renderList("buyer", "national");
    expect(await screen.findByRole("link", { name: "German Derbes" })).toBeTruthy();
    const tag = within(cards()[0]).getByText("Inscrito");
    expect(tag.className).toContain("bg-white");
    expect(tag.className).toContain("text-black");
  });

  it("falls back to Inscripción N when a registration has no name", async () => {
    saveRegistration("buyer", "national", NATIONAL);
    const stored = readRegistrations();
    stored[0].values.fullName = "";
    window.localStorage.setItem("bfw:registrations:v1", JSON.stringify(stored));
    renderList("buyer", "national");
    expect(await screen.findByRole("link", { name: "Inscripción 1" })).toBeTruthy();
  });

  it("shows the guest type on guest cards", async () => {
    saveRegistration("guest", "national", { ...NATIONAL, guestType: "Medios" });
    renderList("guest", "national");
    expect(await within(await screen.findByRole("list", LIST)).findByText(/Medios/)).toBeTruthy();
  });

  it("edits a registration straight from the card", async () => {
    const { id } = saveRegistration("buyer", "national", NATIONAL)!;
    renderList("buyer", "national");
    const edit = await screen.findByRole("link", { name: "Editar German Derbes" });
    expect(edit.getAttribute("href")).toBe(`/inscripciones/compradores/nacionales/${id}#editar`);
  });

  it("asks for confirmation before deleting, and keeps the registration on Cancelar", async () => {
    const { id } = saveRegistration("buyer", "national", NATIONAL)!;
    renderList("buyer", "national");
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar German Derbes" }));
    expect(await screen.findByText("¿Eliminar esta inscripción?")).toBeTruthy();
    expect(getRegistration("buyer", "national", id)).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(getRegistration("buyer", "national", id)).not.toBeNull();
    expect(screen.getByRole("link", { name: "German Derbes" })).toBeTruthy();
  });

  it("deletes the registration once confirmed and removes its card", async () => {
    const { id } = saveRegistration("buyer", "national", NATIONAL)!;
    saveRegistration("buyer", "national", { ...NATIONAL, fullName: "Otra Persona" });
    renderList("buyer", "national");
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar German Derbes" }));
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar" }));
    expect(getRegistration("buyer", "national", id)).toBeNull();
    expect(screen.queryByRole("link", { name: "German Derbes" })).toBeNull();
    expect(cards()).toHaveLength(1);
    expect(await screen.findByText("Inscripción eliminada")).toBeTruthy();
  });

  it("does not show registrations of another kind or category", async () => {
    saveRegistration("buyer", "international", {
      galleryName: "Galería Sur",
      fullName: "John Doe",
      countryCity: "España, Madrid",
      email: "john@example.com",
      phoneWithCountryCode: "+34 600",
      language: "Inglés",
    });
    saveRegistration("guest", "national", { ...NATIONAL, fullName: "Invitada Nacional", guestType: "Speaker" });
    saveRegistration("buyer", "national", { ...NATIONAL, fullName: "Comprador Nacional" });
    renderList("buyer", "national");
    expect(await screen.findByRole("link", { name: "Comprador Nacional" })).toBeTruthy();
    expect(cards()).toHaveLength(1);
    expect(screen.queryByText("John Doe")).toBeNull();
    expect(screen.queryByText("Invitada Nacional")).toBeNull();
  });
});
