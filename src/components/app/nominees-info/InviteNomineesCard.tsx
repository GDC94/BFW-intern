import { SupportCard } from "@/components/app/shared/SupportCard";
import { cn } from "@/lib/utils";

/** "Inscribe a tus nominados": the Programa Nominados entry point, styled like the "¿Tienes dudas?" card. */
export function InviteNomineesCard({ className }: { className?: string }) {
  return (
    <SupportCard
      variant="light"
      className={cn(className)}
      title="Inscribe a tus nominados"
      description="Puedes postular e inscribir a nominados nacionales o internacionales, recuerda que tienes 3 cupos para cada uno y tu galería, debe tener una relación activa con cada uno de ellos."
      action={[
        { label: "Nacionales", href: "/tus-nominados/nacionales" },
        { label: "Internacionales", href: "/tus-nominados/internacionales" },
      ]}
    />
  );
}
