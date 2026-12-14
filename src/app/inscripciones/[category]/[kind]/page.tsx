import { notFound } from "next/navigation";

import { RegistrationListPage } from "@/components/app/inscriptions/InscriptionPages";
import { parseCategorySegment, parseKindSegment, registrationListParams } from "@/lib/inscriptions/fields";

/** All params are prerendered by `generateStaticParams`; opt out of the dev-only instant-shell check. */
export const instant = false;

export function generateStaticParams() {
  return registrationListParams();
}

export default async function RegistrationListRoute({ params }: PageProps<"/inscripciones/[category]/[kind]">) {
  const { category: categorySegment, kind: kindSegment } = await params;
  const category = parseCategorySegment(categorySegment);
  const kind = parseKindSegment(kindSegment);
  if (category === null || kind === null) notFound();
  return <RegistrationListPage category={category} kind={kind} />;
}
