import type { Metadata } from "next";
import { BuilderShell } from "@/components/BuilderShell";
import { JsonLd, buildBuilderSchema } from "@/components/seo/JsonLd";
import { buildMetadata } from "@/lib/seo/buildMetadata";
import { SITE } from "@/constants/site";

export const metadata: Metadata = buildMetadata({
  title: SITE.title,
  description: SITE.description,
  path: "/",
});

export default function Home() {
  return (
    <main className="min-h-dvh pb-20 lg:pb-0">
      <JsonLd data={buildBuilderSchema()} />
      <section className="sr-only" aria-labelledby="about-heading">
        <h2 id="about-heading">عن Design MD Builder</h2>
        <p>
          أداة عربية لإنشاء ملف design.md يصف نظام التصميم كاملا: الألوان وخطوط
          العناوين والنص ومقياس الأحجام والمسافات والحواف والظلال والأزرار
          والمكونات والحركة والأيقونات والتخطيط. تعمل بالكامل داخل المتصفح،
          تحفظ الحالة محليا، وتصدر CSS variables وtailwind.config جاهزين.
        </p>
      </section>
      <BuilderShell />
    </main>
  );
}
