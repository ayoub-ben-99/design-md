import type { Metadata } from "next";
import { ResultsContent } from "@/components/flow/ResultsContent";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { getLocale } from "@/lib/seo/locale";
import { getDictionary } from "@/lib/i18n";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getDictionary(locale);
  return buildMetadata({
    title: `${t.home.resultHeading} — ${t.meta.title}`,
    description: t.meta.description,
    path: "/results",
    locale,
  });
}

export default function ResultsPage() {
  return <ResultsContent />;
}
