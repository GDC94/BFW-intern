import type { ArticleBlock, ArticleSection } from "@/lib/mock/articles";

const p = (text: string): ArticleBlock => ({ type: "p", text });
const ul = (...items: string[]): ArticleBlock => ({ type: "ul", items });

export const NOMINADOS_TITLE = "Programa Nominados ARTBO";

/** The /tus-nominados post: program info, benefits and nominee profile (copy provided by ARTBO). */
export const NOMINADOS_SECTIONS: ArticleSection[] = [
  {
    id: "informacion-del-programa",
    heading: "Información del Programa Nominados ARTBO",
    blocks: [
      p("El Programa Nominados ARTBO invita a las galerías participantes a sugerir compradores clave que contribuyan al desarrollo comercial de su galería."),
      p("Cada galería podrá nominar hasta seis personas, quienes serán contactadas directamente por el equipo de Invitados Especiales de ARTBO. Se recomienda informar previamente a cada persona sobre su nominación y participación en el programa."),
      p("Cada galería podrá nominar:"),
      ul(
        "Tres compradores internacionales. Si la galería no cuenta con compradores internacionales para estos cupos, podrá nominar en su lugar a compradores residentes en otras ciudades de Colombia, excepto Bogotá.",
        "Tres compradores nacionales en Colombia, con una relación activa con la galería.",
      ),
    ],
  },
  {
    id: "beneficios",
    heading: "Beneficios para las personas nominadas",
    blocks: [
      p("Compradores internacionales:"),
      ul(
        "Tres noches de hospedaje cubiertas por ARTBO.",
        "Ingreso a First Choice.",
        "Acceso a eventos de la agenda VIP.",
        "Acceso al Lounge VIP, ubicado en el quinto piso de Ágora Bogotá.",
        "Servicio de minivans VIP desde Ágora Bogotá hacia los hoteles oficiales de ARTBO.",
      ),
      p("Compradores nacionales en Colombia:"),
      ul(
        "Ingreso a First Choice.",
        "Acceso a eventos de la agenda nacional VIP.",
        "Acceso al Lounge VIP, ubicado en el quinto piso de Ágora Bogotá.",
        "Servicio de minivans VIP desde Ágora Bogotá hacia el hotel oficial de ARTBO.",
      ),
      p("Importante: El grupo de compradores nacionales no incluye cortesía de hospedaje."),
    ],
  },
  {
    id: "perfil",
    heading: "Perfil de las personas nominadas",
    blocks: [
      p("Las personas nominadas deben ser compradores activos de la galería, apoyar de manera constante a artistas y proyectos, y participar activamente en el ecosistema artístico."),
      p("No podrán ser nominados:"),
      ul(
        "Artistas.",
        "Curadores vinculados directamente con la galería.",
        "Profesionales de otras galerías.",
        "Familiares directos de la galería.",
      ),
    ],
  },
];
