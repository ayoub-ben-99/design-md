import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { fontVariables } from "@/lib/fonts";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { getLocale, getLocaleConfig } from "@/lib/seo/locale";
import { getDictionary } from "@/lib/i18n";
import { DesignProvider } from "@/context/DesignContext";
import { I18nProvider } from "@/context/I18nContext";
import { FlowShell } from "@/components/flow/FlowShell";
import { Toast } from "@/components/ui/Toast";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  return buildMetadata({
    title: t.meta.title,
    description: t.meta.description,
    path: "/",
    locale,
  });
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f4f6" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0c10" },
  ],
  colorScheme: "light dark",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const { locale, lang, dir } = await getLocaleConfig();
  const [dictionary, arabicDictionary, englishDictionary] = await Promise.all([
    getDictionary(locale),
    getDictionary("ar"),
    getDictionary("en"),
  ]);
  const samples = {
    rtl: arabicDictionary.preview,
    ltr: englishDictionary.preview,
  };

  return (
    <html lang={lang} dir={dir} suppressHydrationWarning>
      <body className={`${fontVariables} min-h-dvh antialiased`}>
        <I18nProvider locale={locale} dictionary={dictionary} samples={samples}>
          <DesignProvider initialLocale={locale}>
            <a
              href="#flow-content"
              className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-50 focus:rounded-lg focus:bg-app-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-app-text focus:shadow-lg"
            >
              {dictionary.skipToOptions}
            </a>
            <div id="flow-content">
              <FlowShell>{children}</FlowShell>
            </div>
            <Toast />
          </DesignProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
