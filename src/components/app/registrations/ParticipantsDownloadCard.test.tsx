// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/app/shared/ToastProvider";
import { saveRegistration } from "@/lib/inscriptions/storage";

import { ParticipantsDownloadCard } from "./ParticipantsDownloadCard";

const renderCard = () =>
  render(
    <ToastProvider>
      <ParticipantsDownloadCard />
    </ToastProvider>,
  );

describe("ParticipantsDownloadCard", () => {
  const createObjectURL = vi.fn<(blob: Blob) => string>(() => "blob:participants");
  const revokeObjectURL = vi.fn();
  let clicked: HTMLAnchorElement[] = [];

  beforeEach(() => {
    window.localStorage.clear();
    clicked = [];
    createObjectURL.mockClear();
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) {
      clicked.push(this);
    });
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("shows the title and the Descargar button", () => {
    renderCard();
    expect(screen.getByText("Descargar información de los participantes")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Descargar" })).toBeTruthy();
  });

  it("uses the light card (black text, black button) to stand apart from the dark card above", () => {
    renderCard();
    const card = screen.getByText("Descargar información de los participantes").closest("div.rounded-\\[7px\\]") as HTMLElement;
    expect(card.className).toContain("bg-[#eee]");
    expect(card.className).toContain("text-black");
    expect(screen.getByRole("button", { name: "Descargar" }).className).toContain("bg-black");
  });

  it("downloads an xlsx with every buyer, special guest and staff registration", async () => {
    saveRegistration(
      { category: "buyer", kind: "national" },
      {
        accountName: "Dover Street Market",
        fullName: "Ana Gómez",
        jobTitle: "Head Buyer",
        email: "ana@example.com",
        phone: "+57 300",
        buyerRelationship: ["Tienen conversaciones en curso", "Tienen negociaciones en curso"],
      },
    );
    saveRegistration(
      { category: "specialGuest" },
      {
        guestTypes: ["Periodista especializado"],
        fullName: "John Doe",
        guestProfile: "Editor",
        website: "https://john.example.com",
        instagram: "@john",
        email: "john@example.com",
        phoneWithCountryCode: "+34 600",
        language: "Inglés",
        guestRelationship: ["Acercamientos en curso"],
      },
    );
    saveRegistration(
      { category: "staff" },
      { staffProfile: "Servicios", fullName: "Pía Ruiz", jobTitle: "Producción", email: "pia@example.com", phone: "+57 301" },
    );
    renderCard();
    fireEvent.click(screen.getByRole("button", { name: "Descargar" }));

    expect(clicked).toHaveLength(1);
    expect(clicked[0].download).toMatch(/^participantes-bfw-\d{4}-\d{2}-\d{2}\.xlsx$/);
    const blob = createObjectURL.mock.calls[0][0];
    expect(blob.type).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    // The package is stored uncompressed, so the sheet text is readable in the bytes.
    const text = new TextDecoder().decode(await blob.arrayBuffer());
    for (const cell of [
      "Categoría",
      "Tipo de invitado",
      "Nombre de la cuenta",
      "Cargo",
      "Su relación con este comprador",
      "Perfil de la persona",
      "Comprador",
      "Invitado especial",
      "Equipo de trabajo",
      "Periodista especializado",
      "Tienen conversaciones en curso, Tienen negociaciones en curso",
      "Ana Gómez",
      "John Doe",
      "Pía Ruiz",
      "Idioma preferido para la comunicación",
      "Inglés",
    ]) {
      expect(text).toContain(cell);
    }
  });

  it("tells the admin when no registration exists yet instead of downloading", () => {
    renderCard();
    fireEvent.click(screen.getByRole("button", { name: "Descargar" }));
    expect(clicked).toHaveLength(0);
    expect(screen.getByText("Todavía no hay participantes inscritos")).toBeTruthy();
  });
});
