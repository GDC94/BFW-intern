import type { Metadata } from "next";

import { AppShell } from "@/components/app/layouts/AppShell";
import { Providers } from "@/components/app/providers";
import { helveticaNeue } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "BFW | Área privada",
  description: "Espacio privado de demostración para participantes de BFW.",
  // Favicon pair (still the ARTBO wordmark, pending BFW assets): black for light browser chrome, white for dark.
  icons: {
    icon: [
      { url: "/favicon-light.png", type: "image/png", media: "(prefers-color-scheme: light)" },
      { url: "/favicon-dark.png", type: "image/png", media: "(prefers-color-scheme: dark)" },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" data-theme="apple" className={`${helveticaNeue.variable} h-full antialiased`}>
      <body className="h-full">
        <Providers>
          <AppShell>{children}</AppShell>
        </Providers>
      </body>
    </html>
  );
}
