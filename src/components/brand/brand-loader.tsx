"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import { BfwLogo } from "@/components/brand/bfw-logo";

const noopSubscribe = () => () => {};

/**
 * BFW wordmark that fills left-to-right over a dimmed copy of itself, centered on the viewport.
 * Portaled to `body`: the route wrapper animates `transform`, which would otherwise make
 * `position: fixed` resolve against that wrapper instead of the viewport.
 */
export function BrandLoader() {
  const isClient = useSyncExternalStore(noopSubscribe, () => true, () => false);
  if (!isClient) return null;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center"
    >
      <span className="sr-only">Cargando…</span>
      <div aria-hidden className="relative w-[140px]">
        <BfwLogo className="block h-auto w-full opacity-15" />
        <BfwLogo className="brand-loader-fill absolute inset-0 block h-auto w-full" />
      </div>
    </div>,
    document.body,
  );
}
