"use client";

import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { usePreviewCopy } from "@/hooks/usePreviewCopy";
import { FONT_BY_KEY, TYPE_SCALE_BY_KEY, buildTypeSystem } from "@/lib/presets";
import { interpolate } from "@/lib/locale";
import { SampleCanvas, SampleFrame } from "@/components/steps/samples/SampleFrame";

/**
 * Result sample for the typography step: the real heading and body specimens
 * set in the chosen fonts and type scale.
 */
export function FontsSample() {
  const { state } = useDesign();
  const { t } = useI18n();
  const c = usePreviewCopy();
  const heading = FONT_BY_KEY[state.headlineFont];
  const body = FONT_BY_KEY[state.bodyFont];
  const scale = TYPE_SCALE_BY_KEY[state.typeScale];
  const type = buildTypeSystem(state.typeScale);
  const sizePx = (token: string) =>
    `${type.sizes.find((size) => size.token === token)?.px ?? 0}px`;

  return (
    <SampleFrame
      label={t.steps.sampleFonts}
      token={`${scale.ratio} · ${scale.label}`}
    >
      <SampleCanvas>
        <div className="min-w-0">
          <p
            style={{
              color: "var(--color-primary)",
              fontSize: "var(--text-xs)",
              fontWeight: 600,
              letterSpacing: "var(--tracking-wide)",
            }}
          >
            {interpolate(c.fontsLine, {
              heading: heading.nameEn,
              body: body.nameEn,
            })}
          </p>

          <h4
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: "var(--text-3xl)",
              fontWeight: 700,
              lineHeight: "var(--leading-tight)",
              letterSpacing: "var(--tracking-tight)",
              color: "var(--color-text)",
              marginTop: "var(--space-2)",
            }}
          >
            {c.headingSample}
          </h4>

          <p
            style={{
              fontFamily: "var(--font-body)",
              fontSize: "var(--text-base)",
              lineHeight: "var(--leading-normal)",
              color: "var(--color-muted)",
              marginTop: "var(--space-2)",
              maxWidth: "42ch",
            }}
          >
            {c.paragraphSample}
          </p>

          <dl
            className="mt-4 grid grid-cols-2 gap-2 font-mono text-[10px] sm:grid-cols-4"
            style={{ borderTop: "1px solid var(--color-border)", paddingTop: "var(--space-3)" }}
          >
            {[
              { key: "base", px: sizePx("base") },
              { key: "lg", px: sizePx("lg") },
              { key: "2xl", px: sizePx("2xl") },
              { key: "3xl", px: sizePx("3xl") },
            ].map((item) => (
              <div key={item.key} className="min-w-0">
                <dt style={{ color: "var(--color-muted)" }}>{item.key}</dt>
                <dd dir="ltr" style={{ color: "var(--color-text)", fontWeight: 600 }}>
                  {item.px}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </SampleCanvas>
    </SampleFrame>
  );
}
