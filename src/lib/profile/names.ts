/**
 * Splits a full name as admin stores it ("Valentina Ospina Duarte") into the
 * first/last pair the profile and greeting use. Whitespace is collapsed; the
 * first token is the first name and everything after it is the last name.
 */
export function splitFullName(fullName: string): { firstName: string; lastName: string } {
  const [firstName = "", ...rest] = fullName.trim().split(/\s+/).filter(Boolean);
  return { firstName, lastName: rest.join(" ") };
}

/**
 * Display casing for a person's name, however it was typed: "gERMAN   derbes" → "German Derbes".
 * Each word (and each part after a hyphen or apostrophe) starts upper-case; whitespace is collapsed.
 */
export function toNameCase(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) =>
      word
        .toLocaleLowerCase("es")
        .replace(/(^|[-'’])(\p{L})/gu, (_, separator: string, letter: string) => separator + letter.toLocaleUpperCase("es")),
    )
    .join(" ");
}
