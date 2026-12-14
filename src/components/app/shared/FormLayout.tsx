import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

/** A label stacked over its control, as on `/perfil`. */
export function FormField({
  label,
  htmlFor,
  children,
}: {
  label: React.ReactNode;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor} className="text-[13px] font-normal tracking-[-0.12px] text-white/60">
        {label}
      </Label>
      {children}
    </div>
  );
}

/** A titled row of a form card: section title on the left, its fields on the right from `md`. */
export function FormSection({
  label,
  children,
  centered = false,
}: {
  label: string;
  children: React.ReactNode;
  centered?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-4 py-6 md:grid-cols-[200px_1fr] md:gap-8",
        centered && "md:items-center",
      )}
    >
      <div
        className={cn(
          "text-base font-normal tracking-[-0.374px] text-white md:text-[17px]",
          !centered && "md:pt-1.5",
        )}
      >
        {label}
      </div>
      <div className="space-y-4">{children}</div>
    </div>
  );
}
