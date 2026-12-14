import { notFound } from "next/navigation";

import { NomineeFormPage } from "@/components/app/nominees/NomineePages";
import { NOMINEE_SLOTS, parseSlot } from "@/lib/nominees/fields";

/** All params are prerendered by `generateStaticParams`; opt out of the dev-only instant-shell check. */
export const instant = false;

export function generateStaticParams() {
  return NOMINEE_SLOTS.map((slot) => ({ slot: String(slot) }));
}

export default async function NominadoNacionalesPage({ params }: PageProps<"/tus-nominados/nacionales/[slot]">) {
  const slot = parseSlot((await params).slot);
  if (slot === null) notFound();
  return <NomineeFormPage kind="national" slot={slot} />;
}
