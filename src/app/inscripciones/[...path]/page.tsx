import { notFound } from "next/navigation";
import { Suspense } from "react";

import { KindChoicePage, RegistrationFormPage, RegistrationListPage } from "@/components/app/inscriptions/InscriptionPages";
import { inscriptionStaticParams, parseInscriptionPath } from "@/lib/inscriptions/fields";

/** Registrations live in the browser, so ids are resolved on the client; the route opts out of the dev-only instant-shell check. */
export const instant = false;

/** Choice, list and new-registration pages are prerendered; per-registration pages render on demand. */
export function generateStaticParams() {
  return inscriptionStaticParams();
}

/**
 * Every page under `/inscripciones/…`: `parseInscriptionPath` maps the segments
 * to a kind choice, a list or a form, following the categories in
 * `@/lib/inscriptions/fields` (buyers nest a kind level; single-form categories do not).
 */
async function Inscription({ params }: Pick<PageProps<"/inscripciones/[...path]">, "params">) {
  const route = parseInscriptionPath((await params).path);
  if (route === null) notFound();
  switch (route.view) {
    case "choice":
      return <KindChoicePage category={route.category} />;
    case "list":
      return <RegistrationListPage scope={route.scope} />;
    case "form":
      return <RegistrationFormPage scope={route.scope} id={route.id} />;
  }
}

export default function InscriptionRoute({ params }: PageProps<"/inscripciones/[...path]">) {
  return (
    <Suspense fallback={null}>
      <Inscription params={params} />
    </Suspense>
  );
}
