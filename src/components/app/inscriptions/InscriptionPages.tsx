import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ArticleBody } from "@/components/app/articles/ArticleBody";
import { ArticleReveal } from "@/components/app/articles/ArticleReveal";
import { RegistrationForm } from "@/components/app/inscriptions/RegistrationForm";
import { RegistrationList } from "@/components/app/inscriptions/RegistrationList";
import { PageGreeting } from "@/components/app/layouts/PageGreeting";
import { Breadcrumb, type BreadcrumbItem } from "@/components/app/shared/Breadcrumb";
import {
  INSCRIPCIONES_INTRO,
  INSCRIPCIONES_OPTIONS,
  INSCRIPCIONES_SECTIONS,
  INSCRIPCIONES_TITLE,
  type InscriptionOption,
} from "@/lib/content/inscripciones";
import {
  categoryPath,
  hasKinds,
  INSCRIPTIONS_PATH,
  listPath,
  REGISTRATION_CATEGORIES,
  REGISTRATION_KINDS,
  type RegistrationCategory,
  type RegistrationScope,
  registrationListTitle,
} from "@/lib/inscriptions/fields";
import { cn } from "@/lib/utils";

const SUBTITLE = "Encuentra toda la información relevante sobre tu participación en BFW";
const ROOT_CRUMB: BreadcrumbItem = { label: "Inscripciones", href: INSCRIPTIONS_PATH };
const TITLE_CLASSNAME = "text-2xl font-medium leading-[1.1] tracking-[-0.01em] text-white lg:text-[29px]";

/** Grid of link cards (whole card clickable), each with a title and a short description. */
export function InscriptionOptionCards({ options }: { options: InscriptionOption[] }) {
  return (
    <ul className={cn("grid grid-cols-1 gap-4 sm:grid-cols-2", options.length >= 3 && "lg:grid-cols-3")}>
      {options.map((option) => (
        <li
          key={option.href}
          className="group relative flex min-h-[148px] flex-col justify-between gap-6 rounded-xl border border-white/10 bg-[#0f0f10] p-4 transition-colors hover:border-white/25 sm:p-5"
        >
          <div className="space-y-2">
            <h3 className="text-lg font-medium leading-snug text-white">
              {/* The ::after stretches this link over the whole card. */}
              <Link
                href={option.href}
                className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-[#0071e3]"
              >
                {option.label}
              </Link>
            </h3>
            <p className="text-[13px] leading-5 text-white/60">{option.description}</p>
          </div>
          <ArrowRight
            aria-hidden
            className="size-4 self-end text-white/60 transition-transform group-hover:translate-x-0.5 group-hover:text-white"
          />
        </li>
      ))}
    </ul>
  );
}

/** `/inscripciones`: program info plus the registration options. */
export function InscriptionsInfoPage() {
  return (
    <ArticleReveal>
      <PageGreeting subtitle={SUBTITLE} />

      <article className="pt-6 lg:pt-[33px]">
        <header className="max-w-[640px] space-y-3">
          <h1 className={TITLE_CLASSNAME}>{INSCRIPCIONES_TITLE}</h1>
          <p className="text-[13px] leading-relaxed text-white/85">{INSCRIPCIONES_INTRO}</p>
        </header>

        <section aria-labelledby="inscription-options-title" className="mt-6 lg:mt-8">
          <h2 id="inscription-options-title" className="mb-4 text-[15px] font-semibold text-white">
            Elige el tipo de inscripción
          </h2>
          <InscriptionOptionCards options={INSCRIPCIONES_OPTIONS} />
        </section>

        {/* Kept at the photo's own ratio so the shot is not cropped. */}
        <div className="relative mt-6 aspect-[1466/636] overflow-hidden rounded-xl bg-[#18181b] lg:mt-8">
          <Image
            src="/nominados/programa-nominados.jpg"
            alt="Sala de museo con un gran cuadro renacentista sobre una pared verde y una escultura de bronce al centro"
            fill
            priority
            sizes="(min-width: 1280px) 900px, 100vw"
            className="object-cover"
          />
        </div>

        <ArticleBody sections={INSCRIPCIONES_SECTIONS} />
      </article>
    </ArticleReveal>
  );
}

/** `/inscripciones/{category}` of a category with kinds (e.g. compradores): choose national or international. */
export function KindChoicePage({ category }: { category: RegistrationCategory }) {
  const { title, description, kinds } = REGISTRATION_CATEGORIES[category];
  const options: InscriptionOption[] = kinds.map((kind) => ({
    label: REGISTRATION_KINDS[kind].label,
    description: REGISTRATION_KINDS[kind].description,
    href: listPath({ category, kind }),
  }));
  return (
    <>
      <PageGreeting subtitle={SUBTITLE} breadcrumb={<Breadcrumb items={[ROOT_CRUMB, { label: title }]} />} />
      <section className="mt-[33px] space-y-5">
        <header className="space-y-2">
          <h1 className={TITLE_CLASSNAME}>{title}</h1>
          <p className="text-[13px] text-white/60">{description}</p>
        </header>
        <InscriptionOptionCards options={options} />
      </section>
    </>
  );
}

/** Root, then the kind choice page (categories with kinds only), then the list. */
function listCrumbs(scope: RegistrationScope): BreadcrumbItem[] {
  const { title } = REGISTRATION_CATEGORIES[scope.category];
  return [
    ROOT_CRUMB,
    ...(hasKinds(scope.category) ? [{ label: title, href: categoryPath(scope.category) }] : []),
    { label: registrationListTitle(scope), href: listPath(scope) },
  ];
}

/** `/inscripciones/{category}[/{kind}]`: every registration of that list. */
export function RegistrationListPage({ scope }: { scope: RegistrationScope }) {
  // Categories with kinds explain themselves on the choice page; the others do it here.
  const description = hasKinds(scope.category) ? null : REGISTRATION_CATEGORIES[scope.category].description;
  return (
    <>
      <PageGreeting subtitle={SUBTITLE} breadcrumb={<Breadcrumb items={listCrumbs(scope)} />} />
      <section className="mt-[33px]">
        <header className="mb-5 space-y-2">
          <h1 className={TITLE_CLASSNAME}>{registrationListTitle(scope)}</h1>
          {description ? <p className="text-[13px] text-white/60">{description}</p> : null}
        </header>
        <RegistrationList scope={scope} />
      </section>
    </>
  );
}

/** `/inscripciones/{category}[/{kind}]/nueva` (no `id`) or `/inscripciones/{category}[/{kind}]/{id}`. */
export function RegistrationFormPage({ scope, id }: { scope: RegistrationScope; id?: string }) {
  const current = id === undefined ? "Nueva inscripción" : "Inscripción";
  return (
    <>
      <PageGreeting subtitle={SUBTITLE} breadcrumb={<Breadcrumb items={[...listCrumbs(scope), { label: current }]} />} />
      <div className="mt-[33px]">
        {/* Keyed so moving from /nueva to the saved registration's URL starts from fresh state. */}
        <RegistrationForm key={id ?? "new"} scope={scope} id={id} />
      </div>
    </>
  );
}
