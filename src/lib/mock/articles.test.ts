import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getArticleBySlug, listArticles, listArticleSlugs } from "./articles";

const PUBLIC_DIR = join(process.cwd(), "public");

describe("articles", () => {
  it("has seven articles with unique slugs", () => {
    const slugs = listArticleSlugs();
    expect(slugs).toHaveLength(7);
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
      "concept-store",
      "inmersion",
      "dialogos-de-industria",
      "montaje-del-showroom",
      "fechas-clave",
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
          ...s.blocks.flatMap((b) => (b.type === "p" ? [b.text] : b.type === "ul" ? b.items : b.items.map((d) => d.title))),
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

  it("drops the logistics and transport article", () => {
    expect(getArticleBySlug("logistica-de-colecciones")).toBeUndefined();
    for (const article of listArticles()) {
      expect(article.title).not.toMatch(/log[ií]stica|transporte/i);
    }
  });

  it("publishes the Concept Store, Inmersión and Diálogos de industria articles", () => {
    expect(getArticleBySlug("concept-store")?.title).toBe(
      "Concept Store: todo lo que necesitas saber para tu participación",
    );
    expect(getArticleBySlug("inmersion")?.title).toBe("Inmersión: postula tu marca en el espacio conceptual de BFW");
    expect(getArticleBySlug("dialogos-de-industria")?.title).toBe(
      "Diálogos de industria: conoce los pasos que debes seguir para postularte",
    );
  });

  it("lists articles from newest to oldest so the featured card is the latest", () => {
    const dates = listArticles().map((a) => a.date);
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("points every cover to an existing file in public/", () => {
    for (const article of listArticles()) {
      expect(article.cover.src).toBe(`/covers/${article.slug}.svg`);
      expect(article.cover.alt.length).toBeGreaterThan(0);
      expect(existsSync(join(PUBLIC_DIR, article.cover.src))).toBe(true);
    }
  });

  it("closes every article with two guideline sections that link to existing PDFs", () => {
    for (const article of listArticles()) {
      const added = article.sections.slice(-2);
      expect(added[0].heading).toMatch(/^Lineamientos/);
      for (const section of added) {
        const docs = section.blocks.flatMap((b) => (b.type === "docs" ? b.items : []));
        expect(docs.length, `${article.slug}#${section.id}`).toBeGreaterThan(0);
        for (const doc of docs) {
          expect(doc.href).toMatch(/^\/lineamientos\/[a-z-]+\.pdf$/);
          const file = join(PUBLIC_DIR, doc.href);
          expect(existsSync(file), doc.href).toBe(true);
          expect(readFileSync(file).subarray(0, 5).toString()).toBe("%PDF-");
        }
      }
    }
  });
});
