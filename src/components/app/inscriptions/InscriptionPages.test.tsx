// @vitest-environment jsdom
import { act, cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ToastProvider } from "@/components/app/shared/ToastProvider";
import { AdminProvider } from "@/lib/admin/store";

import { InscriptionsInfoPage, KindChoicePage, RegistrationFormPage, RegistrationListPage } from "./InscriptionPages";

vi.mock("next/navigation", () => ({ useRouter: () => ({ replace: vi.fn() }) }));
vi.stubGlobal(
  "ResizeObserver",
  class {
    observe() {}
    unobserve() {}
    disconnect() {}
  },
);

const withProviders = (ui: React.ReactNode) =>
  render(
    <ToastProvider>
      <AdminProvider>{ui}</AdminProvider>
    </ToastProvider>,
  );
const crumbs = () =>
  within(screen.getByRole("navigation", { name: "Ruta de navegación" }))
    .getAllByRole("listitem")
    .map((li) => li.textContent);

describe("Inscripciones pages", () => {
  beforeEach(() => window.localStorage.clear());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it("shows the info and the three registration options inside the /inscripciones page", () => {
    vi.useFakeTimers();
    withProviders(<InscriptionsInfoPage />);
    // The post waits for the brand loader before revealing itself.
    act(() => vi.advanceTimersByTime(1500));

    expect(screen.getByRole("heading", { level: 1, name: "Inscripciones BFW" })).toBeTruthy();
    expect(screen.getByText("Encuentra toda la información relevante sobre tu participación en BFW")).toBeTruthy();
    const options = within(screen.getByRole("region", { name: "Elige el tipo de inscripción" }));
    expect(options.getAllByRole("link").map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Compradores", "/inscripciones/compradores"],
      ["Invitados especiales", "/inscripciones/invitados-especiales"],
      ["Equipo de trabajo", "/inscripciones/equipo-de-trabajo"],
    ]);
    expect(screen.queryByText(/ARTBO/)).toBeNull();
  });

  it("lets buyers choose between Nacional and Internacional", () => {
    withProviders(<KindChoicePage category="buyer" />);
    expect(screen.getByRole("heading", { level: 1, name: "Compradores" })).toBeTruthy();
    expect(crumbs()).toEqual(["Inscripciones", "Compradores"]);
    expect(screen.getAllByRole("link", { name: /^(Nacional|Internacional)$/ }).map((l) => l.getAttribute("href"))).toEqual([
      "/inscripciones/compradores/nacionales",
      "/inscripciones/compradores/internacionales",
    ]);
  });

  it("titles a buyer list page and links its breadcrumb back through the choice page", () => {
    withProviders(<RegistrationListPage scope={{ category: "buyer", kind: "international" }} />);
    expect(screen.getByRole("heading", { level: 1, name: "Compradores internacionales" })).toBeTruthy();
    expect(crumbs()).toEqual(["Inscripciones", "Compradores", "Compradores internacionales"]);
    expect(screen.getByRole("link", { name: "Compradores" }).getAttribute("href")).toBe("/inscripciones/compradores");
  });

  it("opens the special guest list straight from Inscripciones, with no kind step", () => {
    withProviders(<RegistrationListPage scope={{ category: "specialGuest" }} />);
    expect(screen.getByRole("heading", { level: 1, name: "Invitados especiales" })).toBeTruthy();
    expect(crumbs()).toEqual(["Inscripciones", "Invitados especiales"]);
  });

  it("explains the staff quota on the staff list", () => {
    withProviders(<RegistrationListPage scope={{ category: "staff" }} />);
    expect(screen.getByRole("heading", { level: 1, name: "Equipo de trabajo" })).toBeTruthy();
    expect(screen.getByText(/hasta 3 con perfil Diseñador y 2 con perfil Servicios/)).toBeTruthy();
  });

  it("shows the full trail of a single-form registration page", () => {
    withProviders(<RegistrationFormPage scope={{ category: "staff" }} />);
    expect(crumbs()).toEqual(["Inscripciones", "Equipo de trabajo", "Nueva inscripción"]);
    expect(screen.getByRole("link", { name: "Equipo de trabajo" }).getAttribute("href")).toBe("/inscripciones/equipo-de-trabajo");
  });

  it("collapses the buyer form page's four-level trail into a Volver link to its list", () => {
    withProviders(<RegistrationFormPage scope={{ category: "buyer", kind: "national" }} />);
    expect(screen.queryByRole("navigation", { name: "Ruta de navegación" })).toBeNull();
    expect(screen.getByRole("link", { name: "Volver" }).getAttribute("href")).toBe(
      "/inscripciones/compradores/nacionales",
    );
  });
});
