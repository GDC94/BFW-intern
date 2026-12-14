import { describe, expect, it } from "vitest";

import { getNavItems, isNavItemActive, NAV_ITEMS } from "./nav";

describe("participant nav", () => {
  const nominees = NAV_ITEMS.find((item) => item.href === "/tus-nominados");

  it('labels the tab "Tus Nominados", under Organiza tu participación after Documentos de ARTBO', () => {
    expect(nominees).toMatchObject({ label: "Tus Nominados", section: "Organiza tu participación" });
    const labels = getNavItems("/").map((item) => item.label);
    expect(labels).not.toContain("Participantes");
    expect(labels.indexOf("Tus Nominados")).toBe(labels.indexOf("Documentos de ARTBO") + 1);
  });

  it("stays active on the slot lists and registration forms", () => {
    expect(isNavItemActive("/tus-nominados", nominees!)).toBe(true);
    expect(isNavItemActive("/tus-nominados/nacionales", nominees!)).toBe(true);
    expect(isNavItemActive("/tus-nominados/internacionales/2", nominees!)).toBe(true);
    expect(isNavItemActive("/documentos", nominees!)).toBe(false);
  });
});
