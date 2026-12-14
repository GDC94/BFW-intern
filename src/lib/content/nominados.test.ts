import { describe, expect, it } from "vitest";

import { NOMINADOS_SECTIONS } from "./nominados";

describe("Programa Nominados content", () => {
  it("has the three table-of-contents entries, in order", () => {
    expect(NOMINADOS_SECTIONS.map((s) => s.heading)).toEqual([
      "Información del Programa Nominados ARTBO",
      "Beneficios para las personas nominadas",
      "Perfil de las personas nominadas",
    ]);
    expect(new Set(NOMINADOS_SECTIONS.map((s) => s.id)).size).toBe(3);
  });

  it("keeps the program text verbatim", () => {
    const text = (index: number) =>
      NOMINADOS_SECTIONS[index].blocks.flatMap((b) => (b.type === "p" ? [b.text] : b.items));
    expect(text(0)).toEqual([
      "El Programa Nominados ARTBO invita a las galerías participantes a sugerir compradores clave que contribuyan al desarrollo comercial de su galería.",
      "Cada galería podrá nominar hasta seis personas, quienes serán contactadas directamente por el equipo de Invitados Especiales de ARTBO. Se recomienda informar previamente a cada persona sobre su nominación y participación en el programa.",
      "Cada galería podrá nominar:",
      "Tres compradores internacionales. Si la galería no cuenta con compradores internacionales para estos cupos, podrá nominar en su lugar a compradores residentes en otras ciudades de Colombia, excepto Bogotá.",
      "Tres compradores nacionales en Colombia, con una relación activa con la galería.",
    ]);
    expect(text(1)).toEqual([
      "Compradores internacionales:",
      "Tres noches de hospedaje cubiertas por ARTBO.",
      "Ingreso a First Choice.",
      "Acceso a eventos de la agenda VIP.",
      "Acceso al Lounge VIP, ubicado en el quinto piso de Ágora Bogotá.",
      "Servicio de minivans VIP desde Ágora Bogotá hacia los hoteles oficiales de ARTBO.",
      "Compradores nacionales en Colombia:",
      "Ingreso a First Choice.",
      "Acceso a eventos de la agenda nacional VIP.",
      "Acceso al Lounge VIP, ubicado en el quinto piso de Ágora Bogotá.",
      "Servicio de minivans VIP desde Ágora Bogotá hacia el hotel oficial de ARTBO.",
      "Importante: El grupo de compradores nacionales no incluye cortesía de hospedaje.",
    ]);
    expect(text(2)).toEqual([
      "Las personas nominadas deben ser compradores activos de la galería, apoyar de manera constante a artistas y proyectos, y participar activamente en el ecosistema artístico.",
      "No podrán ser nominados:",
      "Artistas.",
      "Curadores vinculados directamente con la galería.",
      "Profesionales de otras galerías.",
      "Familiares directos de la galería.",
    ]);
  });
});
