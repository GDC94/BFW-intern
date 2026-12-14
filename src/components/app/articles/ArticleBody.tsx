import type { ReactNode } from "react";

import type { ArticleSection } from "@/lib/mock/articles";

import { ArticleToc } from "./ArticleToc";

/** Post body: sticky "Tabla de contenido" beside the sections. `children` render after the last section. */
export function ArticleBody({ sections, children }: { sections: ArticleSection[]; children?: ReactNode }) {
  return (
    <div className="mt-6 grid gap-6 lg:mt-8 lg:gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,9fr)]">
      <aside className="min-w-0">
        <ArticleToc sections={sections.map(({ id, heading }) => ({ id, heading }))} />
      </aside>

      <div className="min-w-0 space-y-9">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-4">
            <h2 className="text-[15px] font-semibold text-white">{section.heading}</h2>
            <div className="mt-3 space-y-3 text-[13px] leading-relaxed text-white/85">
              {section.blocks.map((block, index) =>
                block.type === "p" ? (
                  <p key={index}>{block.text}</p>
                ) : (
                  <ul key={index} className="list-disc space-y-1 pl-5">
                    {block.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ),
              )}
            </div>
          </section>
        ))}

        {children}
      </div>
    </div>
  );
}
