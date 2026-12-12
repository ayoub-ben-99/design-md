"use client";

import { useEffect, useState } from "react";
import { Check, Download, Sparkles } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { usePreviewCopy } from "@/hooks/usePreviewCopy";
import { resolveDirection } from "@/lib/theme";
import { FONT_BY_KEY } from "@/lib/presets";
import { buttonSizeHeights, buttonStyleLookup } from "@/components/preview/previewStyles";
import { PreviewBadge } from "@/components/preview/PreviewBadge";
import { PreviewActionButton } from "@/components/preview/PreviewActionButton";
import { PreviewCard } from "@/components/preview/PreviewCard";
import { PreviewFields } from "@/components/preview/PreviewFields";
import { PreviewDialog } from "@/components/preview/PreviewDialog";
import { interpolate } from "@/lib/locale";

interface PreviewSpecimenProps {
  onPrimaryAction?: () => void;
}

/**
 * The live preview: heading, paragraph, buttons, card, input, badges, grid and
 * a dialog, all painted with the generated CSS variables.
 */
export function PreviewSpecimen({ onPrimaryAction }: PreviewSpecimenProps) {
  const { state } = useDesign();
  const { locale } = useI18n();
  const c = usePreviewCopy();
  const [dialogOpen, setDialogOpen] = useState(false);
  const headingFont = FONT_BY_KEY[state.headlineFont];
  const bodyFont = FONT_BY_KEY[state.bodyFont];
  const iconProps = { size: state.iconSize, strokeWidth: state.iconStroke };

  useEffect(() => {
    if (!dialogOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialogOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [dialogOpen]);

  const footerMode = interpolate(c.footer, {
    mode: state.colorMode === "dark" ? c.footerDark : c.footerLight,
    container: state.container,
    columns: state.columns,
    direction: resolveDirection(state.direction, locale).toUpperCase(),
  });

  return (
    <div className="flex flex-col gap-4 p-4 sm:p-5">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p
            className="font-semibold"
            style={{
              color: "var(--color-primary)",
              fontSize: "var(--text-xs)",
              letterSpacing: "var(--tracking-wide)",
            }}
          >
            {c.liveLabel}
          </p>
          <h3
            style={{
              fontFamily: "var(--font-heading)",
              fontSize: "var(--text-2xl)",
              fontWeight: 700,
              lineHeight: "var(--leading-tight)",
              letterSpacing: "var(--tracking-tight)",
              marginTop: 4,
            }}
          >
            {state.projectName.trim() || c.liveLabel}
          </h3>
          <p
            style={{
              color: "var(--color-muted)",
              fontSize: "var(--text-sm)",
              lineHeight: "var(--leading-normal)",
              marginTop: 2,
            }}
          >
            {interpolate(c.fontsLine, {
              heading: headingFont.nameEn,
              body: bodyFont.nameEn,
            })}
          </p>
        </div>
        <PreviewBadge tone="success">
          <Check size={12} strokeWidth={2} aria-hidden="true" />
          {c.wcag}
        </PreviewBadge>
      </header>

      <section
        aria-label={c.buttonsAria}
        className="flex flex-wrap items-center gap-2"
      >
        <PreviewActionButton
          styleKey={state.buttonStyle}
          sizeKey={state.buttonSize}
          icon={<Download {...iconProps} aria-hidden="true" />}
          onClick={onPrimaryAction}
        >
          {c.primary}
        </PreviewActionButton>
        <PreviewActionButton
          styleKey={state.buttonStyle === "solid" ? "outline" : "solid"}
          sizeKey={state.buttonSize}
        >
          {c.secondary}
        </PreviewActionButton>
        <button
          type="button"
          aria-label={c.iconButton}
          className="inline-flex cursor-pointer items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
          style={{
            ...buttonStyleLookup.soft,
            width: buttonSizeHeights[state.buttonSize],
            height: buttonSizeHeights[state.buttonSize],
            borderRadius: "var(--radius-base)",
            borderWidth: "var(--border-width)",
            borderStyle: "solid",
            borderColor: "transparent",
          }}
        >
          <Sparkles {...iconProps} aria-hidden="true" />
        </button>
      </section>

      <PreviewCard onOpenDialog={() => setDialogOpen(true)} />
      <PreviewFields />

      <section aria-label={c.typeAria}>
        <h4
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "var(--text-xl)",
            fontWeight: 700,
            lineHeight: "var(--leading-tight)",
            letterSpacing: "var(--tracking-tight)",
          }}
        >
          {c.headingSample}
        </h4>
        <p
          style={{
            color: "var(--color-muted)",
            fontSize: "var(--text-base)",
            lineHeight: "var(--leading-normal)",
            marginTop: 4,
          }}
        >
          {c.paragraphSample}
        </p>
      </section>

      <PreviewDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />

      <p
        className="text-center"
        style={{
          color: "var(--color-muted)",
          fontSize: "var(--text-xs)",
          borderTop: "1px solid var(--color-border)",
          paddingTop: "var(--space-3)",
        }}
      >
        {footerMode}
      </p>
    </div>
  );
}
