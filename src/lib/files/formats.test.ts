import { describe, expect, it } from "vitest";

import { folderFormat, splitByFormat } from "./formats";

const named = (...names: string[]) => names.map((name) => new File(["x"], name));
const names = (files: File[]) => files.map((f) => f.name);

describe("splitByFormat", () => {
  it("keeps only PDFs in the PDF folder, ignoring extension case", () => {
    const { allowed, refused } = splitByFormat("pdf", named("a.pdf", "B.PDF", "c.docx", "d.png", "pdf"));
    expect(names(allowed)).toEqual(["a.pdf", "B.PDF"]);
    expect(names(refused)).toEqual(["c.docx", "d.png", "pdf"]);
  });

  it("keeps .doc and .docx in the Word folder", () => {
    const { allowed, refused } = splitByFormat("archivos-word", named("a.doc", "b.DOCX", "c.pdf", "d.docx.zip"));
    expect(names(allowed)).toEqual(["a.doc", "b.DOCX"]);
    expect(names(refused)).toEqual(["c.pdf", "d.docx.zip"]);
  });

  it("accepts any file in every other folder", () => {
    const files = named("a.pdf", "b.docx", "c.png", "sin-extension");
    expect(splitByFormat("logos", files)).toEqual({ allowed: files, refused: [] });
    expect(folderFormat("logos")).toBeNull();
    expect(folderFormat("constructor")).toBeNull();
  });
});
