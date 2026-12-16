import type { FolderKey } from "./folders";

export type FolderFormat = {
  /** Shown as "Solo {label}" in the dropzone and "no es un archivo {label}" in errors. */
  label: string;
  /** Lowercase, with the leading dot. */
  extensions: readonly string[];
};

/** Folders that take a single format. Every other folder takes any file. */
const FOLDER_FORMATS: Record<string, FolderFormat> = {
  pdf: { label: "PDF", extensions: [".pdf"] },
  "archivos-word": { label: "Word", extensions: [".doc", ".docx"] },
};

export function folderFormat(key: FolderKey): FolderFormat | null {
  return Object.hasOwn(FOLDER_FORMATS, key) ? FOLDER_FORMATS[key] : null;
}

/** Value for a file input's `accept`; empty means any file. It is only a hint: drops bypass it. */
export function acceptAttribute(key: FolderKey): string {
  return folderFormat(key)?.extensions.join(",") ?? "";
}

/**
 * Splits off the files a folder does not take. Checks the extension, not the MIME type:
 * browsers leave the type empty for Word files on machines without Office.
 */
export function splitByFormat(key: FolderKey, files: File[]): { allowed: File[]; refused: File[] } {
  const format = folderFormat(key);
  if (!format) return { allowed: files, refused: [] };
  const matches = (file: File) => format.extensions.some((ext) => file.name.toLowerCase().endsWith(ext));
  return { allowed: files.filter(matches), refused: files.filter((file) => !matches(file)) };
}
