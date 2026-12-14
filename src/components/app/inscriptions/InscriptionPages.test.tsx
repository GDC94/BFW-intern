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

  it("shows the info and the two registration options inside the /inscripciones page", () => {
    vi.useFakeTimers();
    withProviders(<InscriptionsInfoPage />);
    // The post waits for the brand loader before revealing itself.
    act(() => vi.advanceTimersByTime(1500));

    expect(screen.getByRole("heading", { level: 1, name: "Inscripciones BFW" })).toBeTruthy();
    expect(screen.getByText("Encuentra toda la información relevante sobre tu participación en BFW")).toBeTruthy();
    const options = within(screen.getByRole("region", { name: "Elige el tipo de inscripción" }));
    expect(options.getAllByRole("link").map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Compradores", "/inscripciones/compradores"],
      ["Invitados", "/inscripciones/invitados"],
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

  it("lets guests choose between Nacional and Internacional", () => {
    withProviders(<KindChoicePage category="guest" />);
    expect(screen.getByRole("heading", { level: 1, name: "Invitados" })).toBeTruthy();
    expect(screen.getAllByRole("link", { name: /^(Nacional|Internacional)$/ }).map((l) => l.getAttribute("href"))).toEqual([
      "/inscripciones/invitados/nacionales",
      "/inscripciones/invitados/internacionales",
    ]);
  });

  it("titles a list page and links its breadcrumb back through the choice page", () => {
    withProviders(<RegistrationListPage category="guest" kind="international" />);
    expect(screen.getByRole("heading", { level: 1, name: "Invitados internacionales" })).toBeTruthy();
    expect(crumbs()).toEqual(["Inscripciones", "Invitados", "Invitados internacionales"]);
    expect(screen.getByRole("link", { name: "Invitados" }).getAttribute("href")).toBe("/inscripciones/invitados");
  });

  it("labels the new registration form page", () => {
    withProviders(<RegistrationFormPage category="buyer" kind="national" />);
    expect(crumbs()).toEqual(["Inscripciones", "Compradores", "Compradores nacionales", "Nueva inscripción"]);
    expect(screen.getByRole("link", { name: "Compradores nacionales" }).getAttribute("href")).toBe(
      "/inscripciones/compradores/nacionales",
    );
  });
});
