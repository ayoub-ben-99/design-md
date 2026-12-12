import type { ReactNode } from "react";
/* Registers every offered family with @fontsource. Imported for the side
 * effect: it defines the @font-face rules, nothing to pass down. */
import "@/lib/fonts";
import "./globals.css";

/**
 * Root layout is intentionally minimal: a route group cannot render <html>
 * when the locale lives in a dynamic segment below it. The document element is
 * owned by `app/[locale]/layout.tsx`, which knows the language.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return <body className="min-h-dvh antialiased">{children}</body>;
}

export const metadata = {
  title: "Design MD Builder",
};
