import { notFound } from "next/navigation";

import { KindChoicePage } from "@/components/app/inscriptions/InscriptionPages";
import { REGISTRATION_CATEGORIES, REGISTRATION_CATEGORIES_ORDER, parseCategorySegment } from "@/lib/inscriptions/fields";

/** All params are prerendered by `generateStaticParams`; opt out of the dev-only instant-shell check. */
export const instant = false;

export function generateStaticParams() {
  return REGISTRATION_CATEGORIES_ORDER.map((category) => ({ category: REGISTRATION_CATEGORIES[category].segment }));
}

export default async function InscriptionCategoryPage({ params }: PageProps<"/inscripciones/[category]">) {
  const category = parseCategorySegment((await params).category);
  if (category === null) notFound();
  return <KindChoicePage category={category} />;
}
