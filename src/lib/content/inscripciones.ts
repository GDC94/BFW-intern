import { inscriptionsPath } from "@/lib/inscriptions/fields";
import type { ArticleBlock, ArticleSection } from "@/lib/mock/articles";

const p = (text: string): ArticleBlock => ({ type: "p", text });

export const INSCRIPCIONES_TITLE = "Inscripciones BFW";

export const INSCRIPCIONES_INTRO =
  "Desde aquí puedes inscribir a las personas que te acompañarán en BFW. Elige el tipo de inscripción y agrega todas las que necesites.";

export type InscriptionOption = {
  label: string;
  description: string;
  href: string;
};

/** The registration options shown on /inscripciones; a new option is one more entry here. */
export const INSCRIPCIONES_OPTIONS: InscriptionOption[] = [
  {
    label: "Compradores",
    description: "Inscribe a compradores nacionales o internacionales.",
    href: inscriptionsPath("buyer"),
  },
  {
    label: "Invitados",
    description: "Inscribe a speakers, influencers, medios y otros invitados, nacionales o internacionales.",
    href: inscriptionsPath("guest"),
  },
];

/** The /inscripciones post. Placeholder copy until the BFW program information is confirmed. */
export const INSCRIPCIONES_SECTIONS: ArticleSection[] = [
  {
    id: "informacion-del-programa",
    heading: "Información del programa",
    blocks: [
      p("La información del programa de inscripciones de BFW está pendiente de confirmación."),
      p("Mientras tanto, puedes ir registrando a tus compradores e invitados; podrás editar sus datos en cualquier momento."),
    ],
  },
  {
    id: "beneficios",
    heading: "Beneficios",
    blocks: [p("Los beneficios para las personas inscritas están pendientes de confirmación.")],
  },
  {
    id: "condiciones",
    heading: "Condiciones de inscripción",
    blocks: [p("Las condiciones y los perfiles de las personas que se pueden inscribir están pendientes de confirmación.")],
  },
];
