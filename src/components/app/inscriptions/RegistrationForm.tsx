"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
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
  GUEST_FIELDS,
  GUEST_SECTION,
  inscriptionsPath,
  REGISTRATION_CATEGORIES,
  REGISTRATION_KINDS,
  type RegistrationCategory,
  type RegistrationField,
  type RegistrationFieldName,
  type RegistrationKind,
  type RegistrationValues,
} from "@/lib/inscriptions/fields";
import {
  fieldError,
  getRegistration,
  isRegistrationComplete,
  listRegistrations,
  REQUIRED_MESSAGE,
  registrationTitle,
  sanitizePhone,
  saveRegistration,
  suggestedGalleryName,
} from "@/lib/inscriptions/storage";
import { cn } from "@/lib/utils";

/**
 * loading: localStorage not read yet; new: no id yet; registered: read-only;
 * editing: changing a saved registration; missing: `id` is not in this list.
 */
type Mode = "loading" | "new" | "registered" | "editing" | "missing";

// A read-only field stays legible instead of fading to the default 50%.
const LOCKED_CLASSNAME = "disabled:cursor-default disabled:opacity-70";

const NEW_TITLE = "Nueva inscripción";

/** Title of a saved registration: its name, else its position in the list. */
function savedTitle(category: RegistrationCategory, kind: RegistrationKind, id: string): string {
  const list = listRegistrations(category, kind);
  const index = list.findIndex((r) => r.id === id);
  return index === -1 ? NEW_TITLE : registrationTitle(list[index], index + 1);
}

/**
 * Registration form of one list. Without `id` it creates a new registration and
 * then moves to that registration's own page; with `id` it opens the saved one
 * read-only until "Editar datos del …".
 */
export function RegistrationForm({
  category,
  kind,
  id,
}: {
  category: RegistrationCategory;
  kind: RegistrationKind;
  id?: string;
}) {
  const { toast } = useToast();
  const router = useRouter();
  const { noun } = REGISTRATION_CATEGORIES[category];
  const config = REGISTRATION_KINDS[kind];
  const [mode, setMode] = useState<Mode>("loading");
  const [title, setTitle] = useState(NEW_TITLE);
  const [draft, setDraft] = useState<RegistrationValues>({});
  const [saved, setSaved] = useState<RegistrationValues>({});
  // A field only shows its error once the user has left it, not while they are still typing.
  const [touched, setTouched] = useState<Partial<Record<RegistrationFieldName, boolean>>>({});

  useEffect(() => {
    // localStorage is read after mount so the server markup stays stable.
    /* eslint-disable react-hooks/set-state-in-effect */
    if (id === undefined) {
      setDraft({ galleryName: suggestedGalleryName() });
      setTitle(NEW_TITLE);
      setMode("new");
      return;
    }
    const existing = getRegistration(category, kind, id);
    if (!existing) {
      setMode("missing");
      return;
    }
    setSaved(existing.values);
    setDraft(existing.values);
    setTitle(savedTitle(category, kind, id));
    // The pencil on the registration card links here with #editar to open the saved data ready to change.
    setMode(window.location.hash === "#editar" ? "editing" : "registered");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [category, kind, id]);

  const locked = mode === "loading" || mode === "registered";
  const complete = isRegistrationComplete(category, kind, draft);

  function patch(name: RegistrationFieldName, value: string) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if ((mode !== "new" && mode !== "editing") || !complete) return;
    const registration = saveRegistration(category, kind, draft, id);
    if (!registration) {
      toast(`No se pudieron guardar los datos del ${noun} en este navegador`, "error");
      return;
    }
    setSaved(registration.values);
    setDraft(registration.values);
    setTouched({});
    setTitle(savedTitle(category, kind, registration.id));
    toast(mode === "new" ? `${noun[0].toUpperCase()}${noun.slice(1)} inscrito` : `Datos del ${noun} actualizados`);
    setMode("registered");
    // A new registration gets its own URL, so a reload or the back button lands on it, not on a blank form.
    if (id === undefined) router.replace(inscriptionsPath(category, kind, registration.id));
  }

  function handleCancel() {
    setDraft(saved);
    setTouched({});
    setMode("registered");
  }

  if (mode === "missing") {
    return (
      <div className={cn("rounded-lg", CARD_SURFACE_CLASSNAME, "bg-[#0f0f10] space-y-5")}>
        <p className="text-[13px] text-white/85">No encontramos esta inscripción. Es posible que se haya eliminado.</p>
        <Button asChild variant="secondary" className="h-11 rounded-full px-8">
          <Link href={inscriptionsPath(category, kind)}>Volver a la lista</Link>
        </Button>
      </div>
    );
  }

  function renderField(field: RegistrationField) {
    const fieldId = `registration-${field.name}`;
    const value = draft[field.name] ?? "";
    const error = touched[field.name] ? fieldError(category, kind, field.name, value) : null;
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
      const labelId = `${fieldId}-label`;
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
      <FormField key={field.name} htmlFor={fieldId} label={labelContent}>
        <Input
          id={fieldId}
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
          aria-describedby={message ? `${fieldId}-error` : undefined}
          onChange={(e) => patch(field.name, field.input === "tel" ? sanitizePhone(e.target.value) : e.target.value)}
          onBlur={touch}
          className={cn(FIELD_BOX_CLASSNAME, error && "border-destructive", LOCKED_CLASSNAME)}
        />
        {message ? (
          <p id={`${fieldId}-error`} className="text-xs text-destructive">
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
      <h2 className="text-2xl font-light sm:text-3xl">{title}</h2>

      <div className="divide-y divide-white/10">
        {category === "guest" ? (
          <FormSection label={GUEST_SECTION}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{GUEST_FIELDS.map(renderField)}</div>
          </FormSection>
        ) : null}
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
            Inscribir {noun}
          </Button>
        ) : null}
        {mode === "registered" ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setMode("editing")}
            className="h-11 w-full rounded-full px-8 sm:w-auto"
          >
            Editar datos del {noun}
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
