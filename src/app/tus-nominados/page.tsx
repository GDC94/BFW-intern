import Image from "next/image";

import { ArticleBody } from "@/components/app/articles/ArticleBody";
import { ArticleReveal } from "@/components/app/articles/ArticleReveal";
import { PageGreeting } from "@/components/app/layouts/PageGreeting";
import { InviteNomineesCard } from "@/components/app/nominees-info/InviteNomineesCard";
import { NOMINADOS_SECTIONS, NOMINADOS_TITLE } from "@/lib/content/nominados";

export default function NomineesPage() {
  return (
    <ArticleReveal>
      <PageGreeting subtitle="Encuentra toda la información relevante sobre tu participación en ARTBO" />

      <article className="pt-6 lg:pt-[33px]">
        <header className="max-w-[640px]">
          <h1 className="text-2xl font-medium leading-[1.1] lg:text-[29px] tracking-[-0.01em] text-white">
            {NOMINADOS_TITLE}
          </h1>
        </header>

        {/* Kept at the photo's own ratio so the gallery shot is not cropped. */}
        <div className="relative mt-6 aspect-[1466/636] lg:mt-8 overflow-hidden rounded-xl bg-[#18181b]">
          <Image
            src="/nominados/programa-nominados.jpg"
            alt="Sala de museo con un gran cuadro renacentista sobre una pared verde y una escultura de bronce al centro"
            fill
            priority
            sizes="(min-width: 1280px) 900px, 100vw"
            className="object-cover"
          />
        </div>

        <ArticleBody sections={NOMINADOS_SECTIONS}>
          {/* The rail (and its card) is hidden below xl, so the entry point lives in the page there. */}
          <InviteNomineesCard className="xl:hidden" />
        </ArticleBody>
      </article>
    </ArticleReveal>
  );
}
