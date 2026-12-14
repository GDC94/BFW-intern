import { notFound } from "next/navigation";
import { Suspense } from "react";

import { RegistrationFormPage } from "@/components/app/inscriptions/InscriptionPages";
import { parseCategorySegment, parseKindSegment } from "@/lib/inscriptions/fields";

/** Registrations live in the browser, so ids are resolved on the client; the route renders on demand. */
export const instant = false;

async function Registration({ params }: Pick<PageProps<"/inscripciones/[category]/[kind]/[id]">, "params">) {
  const { category: categorySegment, kind: kindSegment, id } = await params;
  const category = parseCategorySegment(categorySegment);
  const kind = parseKindSegment(kindSegment);
  if (category === null || kind === null) notFound();
  return <RegistrationFormPage category={category} kind={kind} id={id} />;
}

export default function RegistrationRoute({ params }: PageProps<"/inscripciones/[category]/[kind]/[id]">) {
  return (
    <Suspense fallback={null}>
      <Registration params={params} />
    </Suspense>
  );
}
