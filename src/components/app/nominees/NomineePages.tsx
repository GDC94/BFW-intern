import { PageGreeting } from "@/components/app/layouts/PageGreeting";
import { NomineeForm } from "@/components/app/nominees/NomineeForm";
import { NomineeSlotList } from "@/components/app/nominees/NomineeSlotList";
import { Breadcrumb } from "@/components/app/shared/Breadcrumb";
import { NOMINEE_KINDS, type NomineeKind, type NomineeSlot, nomineesPath, slotLabel } from "@/lib/nominees/fields";

const SUBTITLE = "Encuentra toda la información relevante sobre tu participación en ARTBO";
const ROOT_CRUMB = { label: "Tus Nominados", href: "/tus-nominados" };

/** `/tus-nominados/{nacionales|internacionales}`: the three slots of one kind. */
export function NomineeSlotsPage({ kind }: { kind: NomineeKind }) {
  const { title } = NOMINEE_KINDS[kind];
  return (
    <>
      <PageGreeting subtitle={SUBTITLE} breadcrumb={<Breadcrumb items={[ROOT_CRUMB, { label: title }]} />} />
      <section className="mt-[33px]" aria-labelledby="nominee-slots-title">
        <h2 id="nominee-slots-title" className="mb-5 text-2xl font-light text-white sm:text-3xl">
          {title}
        </h2>
        <NomineeSlotList kind={kind} />
      </section>
    </>
  );
}

/** `/tus-nominados/{nacionales|internacionales}/{1|2|3}`: the form of one slot. */
export function NomineeFormPage({ kind, slot }: { kind: NomineeKind; slot: NomineeSlot }) {
  const { title } = NOMINEE_KINDS[kind];
  return (
    <>
      <PageGreeting
        subtitle={SUBTITLE}
        breadcrumb={
          <Breadcrumb items={[ROOT_CRUMB, { label: title, href: nomineesPath(kind) }, { label: slotLabel(slot) }]} />
        }
      />
      <div className="mt-[33px]">
        <NomineeForm kind={kind} slot={slot} />
      </div>
    </>
  );
}
