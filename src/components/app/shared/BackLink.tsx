import { ArrowLeft } from "lucide-react";
import Link from "next/link";

/** Link back to the parent page: a white circle with the arrow, then the label. */
export function BackLink({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-10 items-center gap-2.5 rounded-full text-[13px] text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      <span
        aria-hidden
        className="grid size-8 place-items-center rounded-full bg-white text-black transition-transform group-hover:-translate-x-0.5"
      >
        <ArrowLeft className="size-4" />
      </span>
      Volver
    </Link>
  );
}
