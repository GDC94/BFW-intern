"use client";

import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

import { useToast } from "@/components/app/shared/ToastProvider";
import { MorphingModal } from "@/components/motion/morphing-modal";
import { Button } from "@/components/ui/button";
import { NOMINEE_SLOTS, type NomineeKind, type NomineeSlot, nomineesPath, slotLabel } from "@/lib/nominees/fields";
import { deleteNominee, type Nominee, readNominees } from "@/lib/nominees/storage";
import { toNameCase } from "@/lib/profile/names";
import { cn } from "@/lib/utils";

/** The three nominee slots of `kind`, side by side from `md`, each linking to its form with edit and delete actions. */
export function NomineeSlotList({ kind }: { kind: NomineeKind }) {
  const { toast } = useToast();
  // null until localStorage is read after mount, so the server markup stays stable.
  const [nominees, setNominees] = useState<Nominee[] | null>(null);
  // Kept apart from `confirmOpen` so the name stays rendered while the modal animates out.
  const [pending, setPending] = useState<Nominee | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNominees(readNominees().filter((n) => n.kind === kind));
  }, [kind]);

  function askRemoval(nominee: Nominee) {
    setPending(nominee);
    setConfirmOpen(true);
  }

  function confirmRemoval() {
    setConfirmOpen(false);
    if (!pending) return;
    if (!deleteNominee(pending.kind, pending.slot)) {
      toast("No se pudo eliminar al invitado en este navegador", "error");
      return;
    }
    setNominees((current) => current?.filter((n) => n.slot !== pending.slot) ?? null);
    toast("Invitado eliminado");
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-4 md:grid-cols-3" aria-busy={nominees === null || undefined}>
        {NOMINEE_SLOTS.map((slot) => (
          <SlotCard
            key={slot}
            kind={kind}
            slot={slot}
            loading={nominees === null}
            nominee={nominees?.find((n) => n.slot === slot) ?? null}
            onRemove={askRemoval}
          />
        ))}
      </ul>

      {/* Always rendered (closed when `viewId` is null) so AnimatePresence still plays the enter animation. */}
      <MorphingModal
        viewId={confirmOpen ? "remove-nominee" : null}
        onClose={() => setConfirmOpen(false)}
        placement="center"
        portal
        ariaLabel="¿Eliminar a este invitado?"
        className="max-w-[400px] border-white/10 bg-[#161617]"
      >
        <div className="flex flex-col gap-5">
          <div className="space-y-1.5">
            <h2 className="text-xl font-medium tracking-[-0.01em] text-white">¿Eliminar a este invitado?</h2>
            <p className="text-[13px] leading-5 text-white/60">
              {pending
                ? `«${toNameCase(pending.values.fullName ?? "")}» dejará de estar inscrito como ${slotLabel(pending.slot)}. Esta acción no se puede deshacer.`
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

function SlotCard({
  kind,
  slot,
  loading,
  nominee,
  onRemove,
}: {
  kind: NomineeKind;
  slot: NomineeSlot;
  loading: boolean;
  nominee: Nominee | null;
  onRemove: (nominee: Nominee) => void;
}) {
  const label = slotLabel(slot);
  const href = nomineesPath(kind, slot);

  return (
    <li className="relative flex h-full min-h-[148px] flex-col justify-between gap-6 rounded-xl border border-white/10 bg-[#0f0f10] p-4 transition-colors hover:border-white/25 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-medium leading-snug text-white">
          {/* The ::after stretches this link over the whole card; the action buttons sit above it. */}
          <Link
            href={href}
            className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:ring-2 focus-visible:after:ring-[#0071e3]"
          >
            {label}
          </Link>
        </h3>
        {loading ? null : (
          <span
            className={cn(
              "shrink-0 rounded-full border px-3 py-0.5 text-xs",
              nominee ? "border-white bg-white text-black" : "border-white/15 text-white/55",
            )}
          >
            {nominee ? "Inscrito" : "Sin inscribir"}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-3">
        {/* nbsp keeps the row height while the slot is free or still loading. Icons sit -mr-2 so the trash glyph lines up with the tag above. */}
        <p className="min-w-0 truncate text-[13px] text-white/85">
          {nominee ? toNameCase(nominee.values.fullName ?? "") : " "}
        </p>
        <div className="relative z-10 -mr-2 flex shrink-0 gap-1">
          {nominee ? (
            <Button asChild variant="ghost" size="icon-sm" shape="pill" aria-label={`Editar ${label}`}>
              <Link href={`${href}#editar`}>
                <Pencil aria-hidden />
              </Link>
            </Button>
          ) : (
            <Button type="button" variant="ghost" size="icon-sm" shape="pill" aria-label={`Editar ${label}`} disabled>
              <Pencil aria-hidden />
            </Button>
          )}
          <Button
            type="button"
            variant="ghost-destructive"
            size="icon-sm"
            shape="pill"
            aria-label={`Eliminar ${label}`}
            disabled={!nominee}
            onClick={() => nominee && onRemove(nominee)}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
      </div>
    </li>
  );
}
