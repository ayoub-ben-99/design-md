import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { notFound } from "next/navigation";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { getDictionary } from "@/lib/i18n";
import { LOCALES, isLocale, dirForLocale, type Locale } from "@/lib/locale";
import { DesignProvider } from "@/context/DesignContext";
import { I18nProvider } from "@/context/I18nContext";
import { FlowShell } from "@/components/flow/FlowShell";
import { Toast } from "@/components/ui/Toast";

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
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

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return buildMetadata({
    title: t.meta.title,
    description: t.meta.description,
    path: "/",
    locale,
  });
}

/**
 * Locale-owned document. `<html lang dir>` is rendered on the server for each
 * locale, so the Arabic and English pages are correct before any JavaScript
 * runs and each one is independently indexable.
 */
export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [dictionary, arabicDictionary, englishDictionary] = await Promise.all([
    getDictionary(locale as Locale),
    getDictionary("ar"),
    getDictionary("en"),
  ]);
  const samples = {
    rtl: arabicDictionary.preview,
    ltr: englishDictionary.preview,
  };

  return (
    <html lang={locale} dir={dirForLocale(locale as Locale)} suppressHydrationWarning>
      <body className="min-h-dvh antialiased">
        <I18nProvider locale={locale as Locale} dictionary={dictionary} samples={samples}>
          <DesignProvider initialLocale={locale as Locale}>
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
