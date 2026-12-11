import type { Metadata } from "next";
import { BuilderShell } from "@/components/BuilderShell";
import { JsonLd, buildBuilderSchema } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { getLocale } from "@/lib/seo/locale";
import { getDictionary } from "@/lib/i18n";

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

export default async function Home() {
  const locale = await getLocale();
  const t = await getDictionary(locale);

  return (
    <main className="min-h-dvh pb-20 lg:pb-0">
      <JsonLd data={buildBuilderSchema(t.meta.description, t.meta.featureList)} />
      <section className="sr-only" aria-labelledby="about-heading">
        <h2 id="about-heading">{t.meta.aboutTitle}</h2>
        <p>{t.meta.aboutBody}</p>
      </section>
      <BuilderShell />
    </main>
  );
}
