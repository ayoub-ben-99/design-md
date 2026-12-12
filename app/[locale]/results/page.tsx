import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResultsContent } from "@/components/flow/ResultsContent";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { getDictionary } from "@/lib/i18n";
import { isLocale } from "@/lib/locale";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getDictionary(locale);
  return buildMetadata({
    title: `${t.home.resultHeading} — ${t.meta.title}`,
    description: t.meta.description,
    path: "/results",
    locale,
  });
}

export default async function ResultsPage({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <ResultsContent />;
}
