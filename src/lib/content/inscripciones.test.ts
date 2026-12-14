import { describe, expect, it } from "vitest";

import {
  INSCRIPCIONES_INTRO,
  INSCRIPCIONES_OPTIONS,
  INSCRIPCIONES_SECTIONS,
  INSCRIPCIONES_TITLE,
} from "./inscripciones";

const allText = () => [
  INSCRIPCIONES_TITLE,
  INSCRIPCIONES_INTRO,
  ...INSCRIPCIONES_SECTIONS.flatMap((s) => [s.heading, ...s.blocks.flatMap((b) => (b.type === "p" ? [b.text] : b.items))]),
  ...INSCRIPCIONES_OPTIONS.flatMap((o) => [o.label, o.description]),
];

describe("Inscripciones content", () => {
  it("is titled for BFW and never mentions ARTBO", () => {
    expect(INSCRIPCIONES_TITLE).toBe("Inscripciones BFW");
    expect(INSCRIPCIONES_INTRO.length).toBeGreaterThan(0);
    for (const text of allText()) expect(text).not.toMatch(/ARTBO|nominad/i);
  });

  it("has unique table-of-contents entries that say the program information is pending", () => {
    expect(INSCRIPCIONES_SECTIONS.length).toBeGreaterThan(0);
    expect(new Set(INSCRIPCIONES_SECTIONS.map((s) => s.id)).size).toBe(INSCRIPCIONES_SECTIONS.length);
    const text = INSCRIPCIONES_SECTIONS.flatMap((s) => s.blocks.flatMap((b) => (b.type === "p" ? [b.text] : b.items)));
    expect(text.some((t) => /pendiente/i.test(t))).toBe(true);
  });

  it("offers two registration options for now, Compradores then Invitados, each with a description", () => {
    expect(INSCRIPCIONES_OPTIONS.map((o) => [o.label, o.href])).toEqual([
      ["Compradores", "/inscripciones/compradores"],
      ["Invitados", "/inscripciones/invitados"],
    ]);
    for (const option of INSCRIPCIONES_OPTIONS) expect(option.description.length).toBeGreaterThan(0);
  });
});
