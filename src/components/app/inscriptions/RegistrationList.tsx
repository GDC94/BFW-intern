"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useToast } from "@/components/app/shared/ToastProvider";
import { MorphingModal } from "@/components/motion/morphing-modal";
import { Button } from "@/components/ui/button";
import {
  newRegistrationPath,
  REGISTRATION_CATEGORIES,
  type RegistrationScope,
  registrationPath,
} from "@/lib/inscriptions/fields";
import {
  deleteRegistration,
  displayValue,
  isScopeFull,
  listRegistrations,
  type Registration,
  registrationTitle,
  scopeFullMessage,
} from "@/lib/inscriptions/storage";

type Entry = { registration: Registration; title: string };

/**
 * The registrations of one list, as cards with edit and delete actions, plus the
 * button to add another one (disabled once a quota of the list is full).
 */
export function RegistrationList({ scope }: { scope: RegistrationScope }) {
  const { toast } = useToast();
  // null until localStorage is read after mount, so the server markup stays stable.
  const [registrations, setRegistrations] = useState<Registration[] | null>(null);
  // Kept apart from `confirmOpen` so the title stays rendered while the modal animates out.
  const [pending, setPending] = useState<Entry | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const { category, kind } = scope;
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setRegistrations(listRegistrations({ category, kind }));
  }, [category, kind]);

  // Derived from the list in state, so deleting a registration frees its slot right away.
  const full = registrations !== null && isScopeFull(scope, registrations);
  const { summaryField } = REGISTRATION_CATEGORIES[category];

  // Titles are numbered by position, so they are computed once per render for the whole list.
  const entries: Entry[] = (registrations ?? []).map((registration, index) => ({
    registration,
    title: registrationTitle(registration, index + 1),
  }));

  function askRemoval(entry: Entry) {
    setPending(entry);
    setConfirmOpen(true);
  }

  function confirmRemoval() {
    setConfirmOpen(false);
    if (!pending) return;
    if (!deleteRegistration(pending.registration.id)) {
      toast("No se pudo eliminar la inscripción en este navegador", "error");
      return;
    }
    setRegistrations((current) => current?.filter((r) => r.id !== pending.registration.id) ?? null);
    toast("Inscripción eliminada");
  }

  return (
    <>
      <div className="mb-5 space-y-2">
        {full ? (
          <>
            <Button
              type="button"
              variant="secondary"
              shape="pill"
              className="h-11 px-6"
              disabled
              aria-describedby="registration-quota-full"
            >
              <Plus aria-hidden />
              Agregar una nueva inscripción
            </Button>
            <p id="registration-quota-full" className="text-[13px] text-white/60">
              {scopeFullMessage(scope)}
            </p>
          </>
        ) : (
          <Button asChild variant="secondary" shape="pill" className="h-11 px-6">
            <Link href={newRegistrationPath(scope)}>
              <Plus aria-hidden />
              Agregar una nueva inscripción
            </Link>
          </Button>
        )}
      </div>

      {registrations === null ? (
        <div aria-busy className="min-h-[148px]" />
      ) : entries.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/15 p-6 text-[13px] text-white/60">
          Todavía no hay inscripciones en esta lista.
        </p>
      ) : (
        <ul aria-label="Inscripciones registradas" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {entries.map((entry) => (
            <RegistrationCard
              key={entry.registration.id}
              entry={entry}
              href={registrationPath(scope, entry.registration.id)}
              summary={displayValue(entry.registration.values, summaryField)}
              onRemove={askRemoval}
            />
          ))}
        </ul>
      )}

      {/* Always rendered (closed when `viewId` is null) so AnimatePresence still plays the enter animation. */}
      <MorphingModal
        viewId={confirmOpen ? "remove-registration" : null}
        onClose={() => setConfirmOpen(false)}
        placement="center"
        portal
        ariaLabel="¿Eliminar esta inscripción?"
        className="max-w-[400px] border-white/10 bg-[#161617]"
      >
        <div className="flex flex-col gap-5">
          <div className="space-y-1.5">
            <h2 className="text-xl font-medium tracking-[-0.01em] text-white">¿Eliminar esta inscripción?</h2>
            <p className="text-[13px] leading-5 text-white/60">
              {pending
                ? `«${pending.title}» dejará de estar inscrito. Esta acción no se puede deshacer.`
                : null}
            </p>
          </div>
          <div className="flex flex-col gap-2">
            <Button type="button" variant="destructive" shape="pill" className="h-11 w-full" onClick={confirmRemoval}>
              Eliminar
            </Button>
            <Button type="button" variant="ghost" shape="pill" className="h-11 w-full" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
          </div>
        </div>
      </MorphingModal>
    </>
  );
}

function RegistrationCard({
  entry,
  href,
  summary,
  onRemove,
}: {
  entry: Entry;
  href: string;
  /** The category's summary field (cargo, guest types, staff profile), shown before the email. */
  summary: string;
  onRemove: (entry: Entry) => void;
}) {
  const { registration, title } = entry;
  const detail = [summary, registration.values.email].filter(Boolean).join(" · ");

  return (
    <li className="relative flex h-full min-h-[148px] flex-col justify-between gap-6 rounded-xl border border-white/10 bg-[#0f0f10] p-4 transition-colors hover:border-white/25 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-lg font-medium leading-snug text-white">
          {/* The ::after stretches this link over the whole card; the action buttons sit above it. */}
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-[#0071e3]"
          >
            {title}
          </Link>
        </h3>
        <span className="shrink-0 rounded-full border border-white bg-white px-3 py-0.5 text-xs text-black">Inscrito</span>
      </div>

      <div className="flex items-center justify-between gap-3">
        {/* nbsp keeps the row height when there is no detail. Icons sit -mr-2 so the trash glyph lines up with the tag above. */}
        <p className="min-w-0 truncate text-[13px] text-white/85">{detail || " "}</p>
        <div className="relative z-10 -mr-2 flex shrink-0 gap-1">
          <Button asChild variant="ghost" size="icon-sm" shape="pill" aria-label={`Editar ${title}`}>
            <Link href={`${href}#editar`}>
              <Pencil aria-hidden />
            </Link>
          </Button>
          <Button
            type="button"
            variant="ghost-destructive"
            size="icon-sm"
            shape="pill"
            aria-label={`Eliminar ${title}`}
            onClick={() => onRemove(entry)}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
      </div>
    </li>
  );
}
