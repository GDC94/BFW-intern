// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/app/shared/ToastProvider";
import { getNominee, saveNominee } from "@/lib/nominees/storage";

import { NomineeSlotList } from "./NomineeSlotList";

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

const renderList = (kind: "national" | "international") =>
  render(
    <ToastProvider>
      <NomineeSlotList kind={kind} />
    </ToastProvider>,
  );
const card = (n: number) => screen.getAllByRole("listitem")[n - 1];

describe("NomineeSlotList", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(cleanup);

  it("links each of the three slots to its form", () => {
    renderList("international");
    const links = screen.getAllByRole("link", { name: /^Invitado \d$/ });
    expect(links.map((l) => l.getAttribute("href"))).toEqual([
      "/tus-nominados/internacionales/1",
      "/tus-nominados/internacionales/2",
      "/tus-nominados/internacionales/3",
    ]);
  });

  it("shows the registered buyer's name capitalized and a white Inscrito tag", async () => {
    saveNominee("national", 2, NATIONAL);
    renderList("national");
    expect(await within(card(2)).findByText("German Derbes")).toBeTruthy();
    const tag = within(card(2)).getByText("Inscrito");
    expect(tag.className).toContain("bg-white");
    expect(tag.className).toContain("text-black");
    expect(within(card(1)).getByText("Sin inscribir")).toBeTruthy();
    expect(within(card(3)).getByText("Sin inscribir")).toBeTruthy();
  });

  it("disables edit and delete while the slot is free", async () => {
    renderList("national");
    await screen.findAllByText("Sin inscribir");
    const edit = within(card(1)).getByRole("button", { name: "Editar Invitado 1" }) as HTMLButtonElement;
    const remove = within(card(1)).getByRole("button", { name: "Eliminar Invitado 1" }) as HTMLButtonElement;
    expect(edit.disabled).toBe(true);
    expect(remove.disabled).toBe(true);
  });

  it("edits a registered nominee straight from the card", async () => {
    saveNominee("national", 2, NATIONAL);
    renderList("national");
    const edit = await within(card(2)).findByRole("link", { name: "Editar Invitado 2" });
    expect(edit.getAttribute("href")).toBe("/tus-nominados/nacionales/2#editar");
  });

  it("asks for confirmation before deleting, and keeps the nominee on Cancelar", async () => {
    saveNominee("national", 2, NATIONAL);
    renderList("national");
    fireEvent.click(await within(card(2)).findByRole("button", { name: "Eliminar Invitado 2" }));
    expect(await screen.findByText("¿Eliminar a este invitado?")).toBeTruthy();
    expect(getNominee("national", 2)).not.toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(getNominee("national", 2)).not.toBeNull();
    expect(within(card(2)).getByText("German Derbes")).toBeTruthy();
  });

  it("deletes the nominee once confirmed and frees the slot", async () => {
    saveNominee("national", 2, NATIONAL);
    renderList("national");
    fireEvent.click(await within(card(2)).findByRole("button", { name: "Eliminar Invitado 2" }));
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar" }));
    expect(getNominee("national", 2)).toBeNull();
    expect(await within(card(2)).findByText("Sin inscribir")).toBeTruthy();
    expect((within(card(2)).getByRole("button", { name: "Eliminar Invitado 2" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("does not show a nominee of the other kind", async () => {
    saveNominee("international", 1, {
      galleryName: "Galería Sur",
      fullName: "John Doe",
      countryCity: "España, Madrid",
      email: "john@example.com",
      phoneWithCountryCode: "+34 600",
      language: "Inglés",
    });
    renderList("national");
    expect(await screen.findAllByText("Sin inscribir")).toHaveLength(3);
    expect(screen.queryByText("John Doe")).toBeNull();
  });
});
