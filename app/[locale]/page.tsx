import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HomeContent } from "@/components/home/HomeContent";
import { JsonLd, buildBuilderSchema } from "@/components/seo/JsonLd";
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
    title: t.meta.title,
    description: t.meta.description,
    path: "/",
    locale,
  });
}

export default async function Home({ params }: PageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = await getDictionary(locale);

  return (
    <>
      <JsonLd data={buildBuilderSchema(t.meta.description, t.meta.featureList)} />
      <section className="sr-only" aria-labelledby="about-heading">
        <h2 id="about-heading">{t.meta.aboutTitle}</h2>
        <p>{t.meta.aboutBody}</p>
      </section>
      <HomeContent />
    </>
  );
}
