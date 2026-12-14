"use client";

import { SupportCard } from "@/components/app/shared/SupportCard";
import { useToast } from "@/components/app/shared/ToastProvider";
import { buildXlsx, XLSX_MIME_TYPE } from "@/lib/export/xlsx";
import { readRegistrations, registrationRows } from "@/lib/inscriptions/storage";

function todayStamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function downloadFile(bytes: Uint8Array<ArrayBuffer>, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  // Revoke on the next tick so the browser has started the download first.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

/** Admin right-rail card (light, to stand apart from the dark "Crea un nuevo perfil" above): exports every buyer, special guest and staff registration as an .xlsx file. */
export function ParticipantsDownloadCard() {
  const { toast } = useToast();

  function handleDownload() {
    const registrations = readRegistrations();
    if (registrations.length === 0) {
      toast("Todavía no hay participantes inscritos", "error");
      return;
    }
    const bytes = buildXlsx(registrationRows(registrations), "Inscripciones");
    downloadFile(bytes, `participantes-bfw-${todayStamp()}.xlsx`, XLSX_MIME_TYPE);
  }

  return (
    <SupportCard
      variant="light"
      title="Descargar información de los participantes"
      action={{ label: "Descargar", onClick: handleDownload }}
    />
  );
}
