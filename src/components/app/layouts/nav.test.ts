import { describe, expect, it } from "vitest";

import { getNavItems, isNavItemActive, NAV_ITEMS } from "./nav";

describe("participant nav", () => {
  const inscriptions = NAV_ITEMS.find((item) => item.href === "/inscripciones");

  it('labels the tab "Inscripciones", under Organiza tu participación after Documentos de BFW', () => {
    expect(inscriptions).toMatchObject({ label: "Inscripciones", section: "Organiza tu participación" });
    const labels = getNavItems("/").map((item) => item.label);
    expect(labels).not.toContain("Participantes");
    expect(labels).not.toContain("Documentos de ARTBO");
    expect(labels.indexOf("Inscripciones")).toBe(labels.indexOf("Documentos de BFW") + 1);
  });

  it("stays active on the choice pages, lists and registration forms", () => {
    expect(isNavItemActive("/inscripciones", inscriptions!)).toBe(true);
    expect(isNavItemActive("/inscripciones/compradores", inscriptions!)).toBe(true);
    expect(isNavItemActive("/inscripciones/invitados/nacionales", inscriptions!)).toBe(true);
    expect(isNavItemActive("/inscripciones/compradores/internacionales/nueva", inscriptions!)).toBe(true);
    expect(isNavItemActive("/inscripciones/invitados/internacionales/abc-123", inscriptions!)).toBe(true);
    expect(isNavItemActive("/documentos", inscriptions!)).toBe(false);
    expect(isNavItemActive("/inscripcionesx", inscriptions!)).toBe(false);
  });
});
