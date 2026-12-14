"use client";

import { useEffect, useState } from "react";

import {
  MotionSelect,
  MotionSelectContent,
  MotionSelectItem,
  MotionSelectTrigger,
  MotionSelectValue,
} from "@/components/app/shared/MotionSelect";
import { CARD_SURFACE_CLASSNAME } from "@/components/app/shared/cardSurface";
import { FIELD_BOX_CLASSNAME } from "@/components/app/shared/fieldFocus";
import { FormField, FormSection } from "@/components/app/shared/FormLayout";
import { RequiredMark } from "@/components/app/shared/RequiredMark";
import { useToast } from "@/components/app/shared/ToastProvider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  GALLERY_FIELDS,
  GALLERY_SECTION,
  NOMINEE_KINDS,
  type NomineeField,
  type NomineeFieldName,
  type NomineeKind,
  type NomineeSlot,
  type NomineeValues,
  slotLabel,
} from "@/lib/nominees/fields";
import {
  fieldError,
  getNominee,
  isNomineeComplete,
  sanitizePhone,
  saveNominee,
  REQUIRED_MESSAGE,
  suggestedGalleryName,
} from "@/lib/nominees/storage";
import { cn } from "@/lib/utils";

/** loading: localStorage not read yet; new: slot is free; registered: read-only; editing: changing a saved slot. */
type Mode = "loading" | "new" | "registered" | "editing";

// A read-only field stays legible instead of fading to the default 50%.
const LOCKED_CLASSNAME = "disabled:cursor-default disabled:opacity-70";

/** Registration form of one nominee slot; once saved it turns read-only until "Editar datos del invitado". */
export function NomineeForm({ kind, slot }: { kind: NomineeKind; slot: NomineeSlot }) {
  const { toast } = useToast();
  const config = NOMINEE_KINDS[kind];
  const [mode, setMode] = useState<Mode>("loading");
  const [draft, setDraft] = useState<NomineeValues>({});
  const [saved, setSaved] = useState<NomineeValues>({});
  // A field only shows its error once the user has left it, not while they are still typing.
  const [touched, setTouched] = useState<Partial<Record<NomineeFieldName, boolean>>>({});

  useEffect(() => {
    // localStorage is read after mount so the server markup stays stable.
    const existing = getNominee(kind, slot);
    /* eslint-disable react-hooks/set-state-in-effect */
    if (existing) {
      setSaved(existing.values);
      setDraft(existing.values);
      // The pencil on the slot card links here with #editar to open the saved data ready to change.
      setMode(window.location.hash === "#editar" ? "editing" : "registered");
    } else {
      setDraft({ galleryName: suggestedGalleryName() });
      setMode("new");
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [kind, slot]);

  const locked = mode === "loading" || mode === "registered";
  const complete = isNomineeComplete(kind, draft);

  function patch(name: NomineeFieldName, value: string) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if ((mode !== "new" && mode !== "editing") || !complete) return;
    if (!saveNominee(kind, slot, draft)) {
      toast("No se pudieron guardar los datos del invitado en este navegador", "error");
      return;
    }
    const stored = getNominee(kind, slot)?.values ?? draft;
    setSaved(stored);
    setDraft(stored);
    setTouched({});
    toast(mode === "new" ? "Invitado inscrito" : "Datos del invitado actualizados");
    setMode("registered");
  }

  function handleCancel() {
    setDraft(saved);
    setTouched({});
    setMode("registered");
  }

  function renderField(field: NomineeField) {
    const id = `nominee-${field.name}`;
    const value = draft[field.name] ?? "";
    const error = touched[field.name] ? fieldError(kind, field.name, value) : null;
    // An empty required field is flagged by its red outline alone; only other errors (an invalid email) get a text.
    const message = error && error !== REQUIRED_MESSAGE ? error : null;
    const touch = () => setTouched((current) => ({ ...current, [field.name]: true }));
    const labelContent = (
      <>
        {field.label}
        {field.required ? <RequiredMark /> : null}
      </>
    );

    if (field.input === "select") {
      const labelId = `${id}-label`;
      return (
        <FormField key={field.name} label={<span id={labelId}>{labelContent}</span>}>
          {/* The select is touched once focus leaves it entirely (its panel renders inside this wrapper). */}
          <div
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget as Node | null)) touch();
            }}
          >
            <MotionSelect value={value} onValueChange={(v) => patch(field.name, v)} disabled={locked}>
              <MotionSelectTrigger
                aria-labelledby={labelId}
                className={cn(FIELD_BOX_CLASSNAME, error && "border-destructive", LOCKED_CLASSNAME)}
              >
                <MotionSelectValue placeholder="Selecciona una opción" />
              </MotionSelectTrigger>
              <MotionSelectContent>
                {field.options?.map((option) => (
                  <MotionSelectItem key={option} value={option}>
                    {option}
                  </MotionSelectItem>
                ))}
              </MotionSelectContent>
            </MotionSelect>
          </div>
        </FormField>
      );
    }

    return (
      <FormField key={field.name} htmlFor={id} label={labelContent}>
        <Input
          id={id}
          name={field.name}
          type={field.input}
          inputMode={field.input === "tel" ? "tel" : field.input === "email" ? "email" : undefined}
          value={value}
          maxLength={field.input === "tel" ? 25 : 120}
          autoComplete={field.autoComplete}
          disabled={locked}
          required={field.required}
          aria-required={field.required || undefined}
          aria-invalid={error !== null}
          aria-describedby={message ? `${id}-error` : undefined}
          onChange={(e) => patch(field.name, field.input === "tel" ? sanitizePhone(e.target.value) : e.target.value)}
          onBlur={touch}
          className={cn(FIELD_BOX_CLASSNAME, error && "border-destructive", LOCKED_CLASSNAME)}
        />
        {message ? (
          <p id={`${id}-error`} className="text-xs text-destructive">
            {message}
          </p>
        ) : null}
      </FormField>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={mode === "loading" || undefined}
      className={cn("rounded-lg", CARD_SURFACE_CLASSNAME, "bg-[#0f0f10]")}
    >
      <h2 className="text-2xl font-light sm:text-3xl">{slotLabel(slot)}</h2>

      <div className="divide-y divide-white/10">
        <FormSection label={GALLERY_SECTION}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{GALLERY_FIELDS.map(renderField)}</div>
        </FormSection>
        <FormSection label={config.buyerSection}>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{config.buyerFields.map(renderField)}</div>
        </FormSection>
      </div>

      <div className="flex flex-col-reverse gap-3 pt-6 sm:flex-row sm:justify-end">
        {mode === "new" ? (
          <Button type="submit" variant="secondary" disabled={!complete} className="h-11 w-full rounded-full px-8 sm:w-auto">
            Inscribir invitado
          </Button>
        ) : null}
        {mode === "registered" ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setMode("editing")}
            className="h-11 w-full rounded-full px-8 sm:w-auto"
          >
            Editar datos del invitado
          </Button>
        ) : null}
        {mode === "editing" ? (
          <>
            <Button type="button" variant="neutral" onClick={handleCancel} className="h-11 w-full rounded-full px-8 sm:w-auto">
              Cancelar
            </Button>
            <Button type="submit" variant="secondary" disabled={!complete} className="h-11 w-full rounded-full px-8 sm:w-auto">
              Guardar cambios
            </Button>
          </>
        ) : null}
      </div>
    </form>
  );
}
