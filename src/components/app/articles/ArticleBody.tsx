import { ArrowUpRight, FileText } from "lucide-react";
import type { ReactNode } from "react";

import type { ArticleBlock, ArticleSection } from "@/lib/mock/articles";

import { ArticleToc } from "./ArticleToc";

function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case "p":
      return <p>{block.text}</p>;
    case "ul":
      return (
        <ul className="list-disc space-y-1 pl-5">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "docs":
      return (
        <ul className="space-y-2 pt-1">
          {block.items.map((doc) => (
            <li key={doc.href}>
              <a
                href={doc.href}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0f0f10] px-4 py-3 text-white outline-none transition-colors hover:border-white/25 focus-visible:ring-2 focus-visible:ring-[#0071e3]"
              >
                <FileText aria-hidden className="size-4 shrink-0 text-white/55" strokeWidth={1.6} />
                <span className="min-w-0 flex-1 font-medium">{doc.title}</span>
                <span className="text-xs text-white/55">PDF</span>
                <ArrowUpRight aria-hidden className="size-4 shrink-0 text-white/55" strokeWidth={1.6} />
                <span className="sr-only">(se abre en una pestaña nueva)</span>
              </a>
            </li>
          ))}
        </ul>
      );
  }
}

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
              {section.blocks.map((block, index) => (
                <Block key={index} block={block} />
              ))}
            </div>
          </section>
        ))}

        {children}
      </div>
    </div>
  );
}
