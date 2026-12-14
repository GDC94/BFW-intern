import { describe, expect, it } from "vitest";

import { buildXlsx, crc32 } from "./xlsx";

/** Reads the STORED entries of a zip archive back into a name → text map. */
function unzipStored(bytes: Uint8Array): Map<string, string> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const decoder = new TextDecoder();
  const entries = new Map<string, string>();
  let offset = 0;
  while (view.getUint32(offset, true) === 0x04034b50) {
    const method = view.getUint16(offset + 8, true);
    const crc = view.getUint32(offset + 14, true);
    const size = view.getUint32(offset + 18, true);
    const nameLength = view.getUint16(offset + 26, true);
    const extraLength = view.getUint16(offset + 28, true);
    const nameStart = offset + 30;
    const name = decoder.decode(bytes.subarray(nameStart, nameStart + nameLength));
    const dataStart = nameStart + nameLength + extraLength;
    const data = bytes.subarray(dataStart, dataStart + size);
    expect(method).toBe(0);
    expect(crc).toBe(crc32(data));
    entries.set(name, decoder.decode(data));
    offset = dataStart + size;
  }
  return entries;
}

describe("crc32", () => {
  it("matches the standard check value", () => {
    expect(crc32(new TextEncoder().encode("123456789"))).toBe(0xcbf43926);
  });
});

describe("buildXlsx", () => {
  const rows = [
    ["Tipo", "Nombre", "Apellido"],
    ["Nacional", "Ana & <Bea>", "Núñez \"La\""],
  ];

  it("writes a zip with every part a workbook needs", () => {
    const entries = unzipStored(buildXlsx(rows, "Participantes"));
    expect([...entries.keys()].sort()).toEqual([
      "[Content_Types].xml",
      "_rels/.rels",
      "xl/_rels/workbook.xml.rels",
      "xl/workbook.xml",
      "xl/worksheets/sheet1.xml",
    ]);
    expect(entries.get("xl/workbook.xml")).toContain('<sheet name="Participantes" sheetId="1" r:id="rId1"/>');
  });

  it("ends with an end-of-central-directory record counting every entry", () => {
    const bytes = buildXlsx(rows, "Participantes");
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const eocd = bytes.byteLength - 22;
    expect(view.getUint32(eocd, true)).toBe(0x06054b50);
    expect(view.getUint16(eocd + 10, true)).toBe(5);
  });

  it("places each value in its cell, XML-escaped", () => {
    const sheet = unzipStored(buildXlsx(rows, "Participantes")).get("xl/worksheets/sheet1.xml") ?? "";
    expect(sheet).toContain('<c r="A1" t="inlineStr"><is><t xml:space="preserve">Tipo</t></is></c>');
    expect(sheet).toContain('<c r="B2" t="inlineStr"><is><t xml:space="preserve">Ana &amp; &lt;Bea&gt;</t></is></c>');
    expect(sheet).toContain('<c r="C2" t="inlineStr"><is><t xml:space="preserve">Núñez &quot;La&quot;</t></is></c>');
  });
});
