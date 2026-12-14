import Image from "next/image";
import { notFound } from "next/navigation";

import { ArticleBody } from "@/components/app/articles/ArticleBody";
import { ArticleReveal } from "@/components/app/articles/ArticleReveal";
import { ArticleSources } from "@/components/app/articles/ArticleSources";
import { PageGreeting } from "@/components/app/layouts/PageGreeting";
import { Breadcrumb } from "@/components/app/shared/Breadcrumb";
import { formatArticleDate, getArticleBySlug, listArticleSlugs } from "@/lib/mock/articles";

/** All params are prerendered by `generateStaticParams`; opt out of the dev-only instant-shell check. */
export const instant = false;

export function generateStaticParams() {
  return listArticleSlugs().map((slug) => ({ slug }));
}

export default async function ArticlePage({ params }: PageProps<"/articulos/[slug]">) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);
  if (!article) notFound();

  return (
    <ArticleReveal>
      <PageGreeting
        subtitle="Encuentra toda la información relevante sobre tu participación en ARTBO"
        breadcrumb={<Breadcrumb items={[{ label: "Información y fechas", href: "/" }, { label: article.title }]} />}
      />

      <article className="pt-6 lg:pt-[33px]">
        <header className="max-w-[640px]">
          <h1 className="text-2xl font-medium leading-[1.1] lg:text-[29px] tracking-[-0.01em] text-white">
            {article.title}
          </h1>
          <p className="mt-4 max-w-[440px] text-xs leading-[1.45] text-white/80">
            {article.intro}
          </p>
          <p className="mt-3 text-xs text-white/45">
            {article.category} · {formatArticleDate(article.date)} · {article.readMinutes} min de lectura
          </p>
        </header>

        <div className="relative mt-6 aspect-[900/500] lg:mt-8 overflow-hidden rounded-xl bg-[#18181b]">
          <Image
            src={article.cover.src}
            alt={article.cover.alt}
            fill
            priority
            unoptimized
            sizes="(min-width: 1280px) 900px, 100vw"
            className="object-cover"
          />
        </div>

        <ArticleBody sections={article.sections}>
          {article.sources.length > 0 ? <ArticleSources sources={article.sources} /> : null}
        </ArticleBody>
      </article>
    </ArticleReveal>
  );
}
