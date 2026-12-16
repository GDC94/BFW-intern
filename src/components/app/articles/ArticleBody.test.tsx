// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { ArticleBody } from "./ArticleBody";

describe("ArticleBody", () => {
  afterEach(cleanup);

  it("lists a section in the table of contents and opens its documents in a new tab", () => {
    render(
      <main>
        <ArticleBody
          sections={[
            {
              id: "lineamientos",
              heading: "Lineamientos de participación",
              blocks: [
                { type: "p", text: "Lee el documento completo." },
                { type: "docs", items: [{ title: "Lineamientos de Inmersión", href: "/lineamientos/inmersion.pdf" }] },
              ],
            },
          ]}
        />
      </main>,
    );

    const toc = screen.getByRole("navigation", { name: "Tabla de contenido" });
    expect(within(toc).getByRole("link").getAttribute("href")).toBe("#lineamientos");

    const doc = screen.getByRole("link", { name: /Lineamientos de Inmersión/ });
    expect(doc.getAttribute("href")).toBe("/lineamientos/inmersion.pdf");
    expect(doc.getAttribute("target")).toBe("_blank");
  });
});
