import { describe, expect, it } from "vitest";
import { getArticleBySlug, listArticles, listArticleSlugs } from "./articles";

describe("articles", () => {
  it("has between 4 and 6 articles with unique slugs", () => {
    const slugs = listArticleSlugs();
    expect(slugs.length).toBeGreaterThanOrEqual(4);
    expect(slugs.length).toBeLessThanOrEqual(6);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("finds an article by slug", () => {
    const [first] = listArticles();
    expect(getArticleBySlug(first.slug)?.title).toBe(first.title);
  });

  it("returns undefined for an unknown slug", () => {
    expect(getArticleBySlug("no-existe")).toBeUndefined();
  });

  it("lists the fashion week articles in order, with no art-fair wording", () => {
    expect(listArticleSlugs()).toEqual([
      "montaje-del-showroom",
      "fechas-clave",
      "logistica-de-colecciones",
      "pasarela-y-prensa",
      "vender-en-bfw",
    ]);
    for (const article of listArticles()) {
      const texts = [
        article.title,
        article.excerpt,
        article.intro,
        article.cover.alt,
        ...article.sections.flatMap((s) => [
          s.heading,
          ...s.blocks.flatMap((b) => (b.type === "p" ? [b.text] : b.items)),
        ]),
      ];
      for (const text of texts) {
        expect(text).not.toMatch(/ARTBO|obra|galer[ií]a|coleccionista/i);
      }
    }
  });

  it("gives every section a unique anchor id and some content", () => {
    for (const article of listArticles()) {
      const ids = article.sections.map((s) => s.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const section of article.sections) {
        expect(section.heading.length).toBeGreaterThan(0);
        expect(section.blocks.length).toBeGreaterThan(0);
      }
    }
  });
});
