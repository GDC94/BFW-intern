"use client";

import { useCallback } from "react";

import { useToast } from "@/components/app/shared/ToastProvider";
import { MAX_FILE_MB } from "@/lib/files/constants";
import { pluralFiles } from "@/lib/files/format";
import { folderFormat, splitByFormat } from "@/lib/files/formats";
import type { FolderKey } from "@/lib/files/folders";
import { useFiles } from "@/lib/files/store";

/** Adds picked/dropped files to a folder and reports the outcome in a toast. */
export function useUpload() {
  const { addFiles } = useFiles();
  const { toast } = useToast();

  return useCallback(
    (folder: FolderKey, files: File[]) => {
      if (files.length === 0) return;
      const { allowed, refused } = splitByFormat(folder, files);
      const rejected = allowed.length > 0 ? addFiles(folder, allowed) : [];
      const added = allowed.length - rejected.length;
      if (added > 0) toast(`${pluralFiles(added)} ${added === 1 ? "agregado" : "agregados"}`);
      if (refused.length > 0) {
        const label = folderFormat(folder)?.label;
        toast(
          refused.length === 1
            ? `"${refused[0].name}" no es un archivo ${label}`
            : `${refused.length} archivos no son ${label}`,
          "error",
        );
      }
      if (rejected.length > 0) {
        toast(
          rejected.length === 1
            ? `"${rejected[0].name}" supera el límite de ${MAX_FILE_MB} MB`
            : `${rejected.length} archivos superan el límite de ${MAX_FILE_MB} MB`,
          "error",
        );
      }
    },
    [addFiles, toast],
  );
}
