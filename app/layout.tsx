import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/lib/fonts";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { SITE } from "@/constants/site";
import { DesignProvider } from "@/context/DesignContext";
import "./globals.css";

export const metadata: Metadata = buildMetadata({
  title: SITE.title,
  description: SITE.description,
  path: "/",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f4f6" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c10" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={SITE.lang} dir={SITE.dir} suppressHydrationWarning>
      <body className={`${fontVariables} min-h-dvh antialiased`}>
        <a
          href="#options-panel"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-lg focus:bg-app-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-app-text focus:shadow-lg"
        >
          تخطَّ إلى لوحة الخيارات
        </a>
        <DesignProvider>{children}</DesignProvider>
      </body>
    </html>
  );
}
