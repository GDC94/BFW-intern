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
import { FIELD_BOX_CLASSNAME, FIELD_SURFACE_CLASSNAME } from "@/components/app/shared/fieldFocus";
import { FormField, FormSection } from "@/components/app/shared/FormLayout";
import { RequiredMark } from "@/components/app/shared/RequiredMark";
import { useToast } from "@/components/app/shared/ToastProvider";
import { Checkbox } from "@/components/motion/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  listPath,
  type MultiSelectField,
  REGISTRATION_CATEGORIES,
  type RegistrationField,
  type RegistrationFieldName,
  type RegistrationScope,
  type RegistrationValues,
  registrationFields,
  registrationPath,
  registrationSections,
  type SelectField,
  type TextFieldName,
} from "@/lib/inscriptions/fields";
import {
  fieldError,
  fullOptions,
  getRegistration,
  isRegistrationComplete,
  listRegistrations,
  quotaError,
  REQUIRED_MESSAGE,
  registrationTitle,
  sanitizePhone,
  saveRegistration,
  suggestedAccountName,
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
function savedTitle(scope: RegistrationScope, id: string): string {
  const list = listRegistrations(scope);
  const index = list.findIndex((r) => r.id === id);
  return index === -1 ? NEW_TITLE : registrationTitle(list[index], index + 1);
}

/**
 * Registration form of one list. Without `id` it creates a new registration and
 * then moves to that registration's own page; with `id` it opens the saved one
 * read-only until "Editar datos del …".
 */
export function RegistrationForm({ scope, id }: { scope: RegistrationScope; id?: string }) {
  const { toast } = useToast();
  const router = useRouter();
  const { category, kind } = scope;
  const { noun } = REGISTRATION_CATEGORIES[category];
  const [mode, setMode] = useState<Mode>("loading");
  // Quota options taken by the other registrations of this list, disabled in their select.
  const [full, setFull] = useState<Partial<Record<TextFieldName, string[]>>>({});
  const [title, setTitle] = useState(NEW_TITLE);
  const [draft, setDraft] = useState<RegistrationValues>({});
  const [saved, setSaved] = useState<RegistrationValues>({});
  // A field only shows its error once the user has left it, not while they are still typing.
  const [touched, setTouched] = useState<Partial<Record<RegistrationFieldName, boolean>>>({});

  useEffect(() => {
    // localStorage is read after mount so the server markup stays stable.
    /* eslint-disable react-hooks/set-state-in-effect */
    const current = { category, kind };
    setFull(fullOptions(current, id));
    if (id === undefined) {
      const hasAccount = registrationFields(current).some((field) => field.name === "accountName");
      setDraft(hasAccount ? { accountName: suggestedAccountName() } : {});
      setTitle(NEW_TITLE);
      setMode("new");
      return;
    }
    const existing = getRegistration(current, id);
    if (!existing) {
      setMode("missing");
      return;
    }
    setSaved(existing.values);
    setDraft(existing.values);
    setTitle(savedTitle(current, id));
    // The pencil on the registration card links here with #editar to open the saved data ready to change.
    setMode(window.location.hash === "#editar" ? "editing" : "registered");
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [category, kind, id]);

  const locked = mode === "loading" || mode === "registered";
  const complete = isRegistrationComplete(scope, draft);

  function patch(name: RegistrationFieldName, value: string | string[]) {
    setDraft((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if ((mode !== "new" && mode !== "editing") || !complete) return;
    // The quota can fill up from another tab after this form opened.
    const quota = quotaError(scope, draft, id);
    if (quota) {
      setFull(fullOptions(scope, id));
      toast(quota, "error");
      return;
    }
    const registration = saveRegistration(scope, draft, id);
    if (!registration) {
      toast(`No se pudieron guardar los datos del ${noun} en este navegador`, "error");
      return;
    }
    setSaved(registration.values);
    setDraft(registration.values);
    setTouched({});
    setTitle(savedTitle(scope, registration.id));
    toast(mode === "new" ? `${noun[0].toUpperCase()}${noun.slice(1)} inscrito` : `Datos del ${noun} actualizados`);
    setMode("registered");
    // A new registration gets its own URL, so a reload or the back button lands on it, not on a blank form.
    if (id === undefined) router.replace(registrationPath(scope, registration.id));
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
          <Link href={listPath(scope)}>Volver a la lista</Link>
        </Button>
      </div>
    );
  }

  function labelContent(field: RegistrationField) {
    return (
      <>
        {field.label}
        {field.required ? <RequiredMark /> : null}
      </>
    );
  }

  /** Marks a field touched once focus leaves its wrapper entirely (a select panel or checkbox group renders inside it). */
  function touchOnLeave(name: RegistrationFieldName) {
    return (event: React.FocusEvent<HTMLElement>) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setTouched((current) => ({ ...current, [name]: true }));
      }
    };
  }

  function renderSelect(field: SelectField, error: string | null) {
    const labelId = `registration-${field.name}-label`;
    const taken = full[field.name] ?? [];
    return (
      <FormField key={field.name} label={<span id={labelId}>{labelContent(field)}</span>}>
        <div onBlur={touchOnLeave(field.name)}>
          <MotionSelect value={draft[field.name] ?? ""} onValueChange={(v) => patch(field.name, v)} disabled={locked}>
            <MotionSelectTrigger
              aria-labelledby={labelId}
              className={cn(FIELD_BOX_CLASSNAME, error && "border-destructive", LOCKED_CLASSNAME)}
            >
              <MotionSelectValue placeholder="Selecciona una opción" />
            </MotionSelectTrigger>
            <MotionSelectContent>
              {field.options.map((option) => {
                const quota = field.quotas?.[option];
                return (
                  <MotionSelectItem key={option} value={option} textValue={option} disabled={taken.includes(option)}>
                    {quota === undefined ? option : `${option} (hasta ${quota})`}
                  </MotionSelectItem>
                );
              })}
            </MotionSelectContent>
          </MotionSelect>
        </div>
      </FormField>
    );
  }

  /** A multiple choice field: one checkbox per option, named as a group by the field label. */
  function renderMultiSelect(field: MultiSelectField, error: string | null) {
    const labelId = `registration-${field.name}-label`;
    const chosen = draft[field.name] ?? [];
    const toggle = (option: string, checked: boolean) =>
      patch(
        field.name,
        field.options.filter((o) => (o === option ? checked : chosen.includes(o))),
      );
    return (
      <div key={field.name} className="sm:col-span-2">
        <FormField label={<span id={labelId}>{labelContent(field)}</span>}>
          <div
            role="group"
            aria-labelledby={labelId}
            onBlur={touchOnLeave(field.name)}
            className={cn(
              "flex flex-col gap-3 rounded-lg border border-input p-3",
              error && "border-destructive",
            )}
          >
            {field.options.map((option) => (
              <Checkbox
                key={option}
                id={`registration-${field.name}-${field.options.indexOf(option)}`}
                label={option}
                checked={chosen.includes(option)}
                onCheckedChange={(checked) => toggle(option, checked)}
                disabled={locked}
              />
            ))}
          </div>
        </FormField>
      </div>
    );
  }

  function renderField(field: RegistrationField) {
    const fieldId = `registration-${field.name}`;
    const value = draft[field.name];
    const error = touched[field.name] ? fieldError(scope, field.name, value) : null;
    if (field.input === "select") return renderSelect(field, error);
    if (field.input === "multiselect") return renderMultiSelect(field, error);

    const text = draft[field.name] ?? "";
    // An empty required field is flagged by its red outline alone; only other errors (an invalid email) get a text.
    const message = error && error !== REQUIRED_MESSAGE ? error : null;
    const shared = {
      id: fieldId,
      name: field.name,
      value: text,
      placeholder: field.placeholder,
      autoComplete: field.autoComplete,
      disabled: locked,
      required: field.required,
      "aria-required": field.required || undefined,
      "aria-invalid": error !== null,
      "aria-describedby": message ? `${fieldId}-error` : undefined,
      onBlur: () => setTouched((current) => ({ ...current, [field.name]: true })),
    };

    return (
      <div key={field.name} className={cn(field.input === "textarea" && "sm:col-span-2")}>
        <FormField htmlFor={fieldId} label={labelContent(field)}>
          {field.input === "textarea" ? (
            <Textarea
              {...shared}
              rows={4}
              maxLength={1000}
              onChange={(e) => patch(field.name, e.target.value)}
              className={cn(FIELD_SURFACE_CLASSNAME, "min-h-[104px]", error && "border-destructive", LOCKED_CLASSNAME)}
            />
          ) : (
            <Input
              {...shared}
              type={field.input}
              inputMode={field.input === "tel" ? "tel" : field.input === "email" ? "email" : field.input === "url" ? "url" : undefined}
              maxLength={field.input === "tel" ? 25 : 120}
              onChange={(e) => patch(field.name, field.input === "tel" ? sanitizePhone(e.target.value) : e.target.value)}
              className={cn(FIELD_BOX_CLASSNAME, error && "border-destructive", LOCKED_CLASSNAME)}
            />
          )}
          {message ? (
            <p id={`${fieldId}-error`} className="text-xs text-destructive">
              {message}
            </p>
          ) : null}
        </FormField>
      </div>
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
        {registrationSections(scope).map((section) => (
          <FormSection key={section.label} label={section.label}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{section.fields.map(renderField)}</div>
          </FormSection>
        ))}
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
