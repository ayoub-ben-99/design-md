"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Download, Sparkles, X } from "lucide-react";
import { gsap, prefersReducedMotion, useGSAP } from "@/lib/gsap";
import { useDesign } from "@/context/DesignContext";
import { BUTTON_SIZE_BY_KEY, FONT_BY_KEY, GUTTER_PX, MOTION_BY_KEY } from "@/lib/presets";
import {
  badgeBase,
  buttonStyleLookup,
  buttonSizeHeights,
  cardSurface,
  dialogSurface,
  inputSurface,
} from "@/components/preview/previewStyles";
import type { ButtonSizeKey, ButtonStyleKey } from "@/types/design";

interface PreviewSpecimenProps {
  onPrimaryAction?: () => void;
}

function PreviewBadge({
  children,
  tone = "primary",
}: {
  children: React.ReactNode;
  tone?: "primary" | "success" | "error";
}) {
  const color =
    tone === "success"
      ? "var(--color-success)"
      : tone === "error"
        ? "var(--color-error)"
        : "var(--color-primary)";
  return (
    <span
      style={{
        ...badgeBase,
        backgroundColor: `color-mix(in srgb, ${color} 14%, var(--color-surface))`,
        color,
      }}
    >
      {children}
    </span>
  );
}

export function PreviewActionButton({
  styleKey,
  sizeKey,
  children,
  icon,
  onClick,
  type = "button",
}: {
  styleKey: ButtonStyleKey;
  sizeKey: ButtonSizeKey;
  children: React.ReactNode;
  icon?: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
}) {
  const size = BUTTON_SIZE_BY_KEY[sizeKey];
  return (
    <button
      type={type}
      onClick={onClick}
      className="inline-flex cursor-pointer items-center justify-center font-semibold transition-[background-color,color,border-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
      style={{
        ...buttonStyleLookup[styleKey],
        height: buttonSizeHeights[sizeKey],
        paddingInline: size.paddingInline,
        fontSize: size.fontSize,
        borderRadius: "var(--radius-base)",
        borderWidth: "var(--border-width)",
        borderStyle: "solid",
        gap: Math.max(6, size.fontSize / 2.5),
        transitionDuration: "var(--duration)",
        transitionTimingFunction: "var(--ease)",
      }}
    >
      {icon ? <span className="inline-flex shrink-0">{icon}</span> : null}
      {children}
    </button>
  );
}

export function PreviewSpecimen({ onPrimaryAction }: PreviewSpecimenProps) {
  const { state } = useDesign();
  const [dialogOpen, setDialogOpen] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const motion = MOTION_BY_KEY[state.motion];
  const headingFont = FONT_BY_KEY[state.headlineFont];
  const bodyFont = FONT_BY_KEY[state.bodyFont];

  // Pulse the card whenever the shadow changes.
  useGSAP(
    () => {
      if (!cardRef.current || state.motion === "none" || prefersReducedMotion()) return;
      const tween = gsap.fromTo(
        cardRef.current,
        { y: 3 },
        {
          y: 0,
          duration: Math.min(Math.max(motion.duration / 1000, 0.15), 0.35),
          ease: motion.gsapEase,
          clearProps: "transform",
        },
      );
      return () => {
        tween.kill();
      };
    },
    {
      scope: cardRef,
      dependencies: [state.shadow],
      revertOnUpdate: true,
    },
  );

  useEffect(() => {
    if (!dialogOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDialogOpen(false);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [dialogOpen]);

  const iconProps = { size: state.iconSize, strokeWidth: state.iconStroke };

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
            معاينة حية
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
            {state.projectName.trim() || "مشروعي"}
          </h3>
          <p
            style={{
              color: "var(--color-muted)",
              fontSize: "var(--text-sm)",
              lineHeight: "var(--leading-normal)",
              marginTop: 2,
            }}
          >
            {headingFont.family} للعناوين · {bodyFont.family} للنص
          </p>
        </div>
        <PreviewBadge tone="success">
          <Check size={12} strokeWidth={2} aria-hidden="true" />
          WCAG AA
        </PreviewBadge>
      </header>

      <section aria-label="عرض الأزرار" className="flex flex-wrap items-center gap-2">
        <PreviewActionButton
          styleKey={state.buttonStyle}
          sizeKey={state.buttonSize}
          icon={<Download {...iconProps} aria-hidden="true" />}
          onClick={onPrimaryAction}
        >
          تحميل
        </PreviewActionButton>
        <PreviewActionButton
          styleKey={state.buttonStyle === "solid" ? "outline" : "solid"}
          sizeKey={state.buttonSize}
        >
          ثانوي
        </PreviewActionButton>
        <button
          type="button"
          aria-label="زر أيقونة تجريبي"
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

      <article ref={cardRef} style={cardSurface} aria-label="مثال بطاقة">
        <div className="flex items-start justify-between gap-2">
          <div>
            <PreviewBadge>جديد</PreviewBadge>
            <h4
              style={{
                fontFamily: "var(--font-heading)",
                fontSize: "var(--text-lg)",
                fontWeight: 600,
                lineHeight: "var(--leading-snug)",
                marginTop: 8,
              }}
            >
              نظام تصميم متكامل
            </h4>
          </div>
          <span
            aria-hidden="true"
            className="inline-flex shrink-0 items-center justify-center"
            style={{
              width: 32,
              height: 32,
              borderRadius: "var(--radius-sm)",
              backgroundColor: "var(--color-primary-soft)",
              color: "var(--color-primary)",
            }}
          >
            <Sparkles {...iconProps} />
          </span>
        </div>
        <p
          style={{
            color: "var(--color-muted)",
            fontSize: "var(--text-sm)",
            lineHeight: "var(--leading-normal)",
            marginTop: 6,
          }}
        >
          الألوان والخطوط والمسافات والحواف والظلال تُطبَّق هنا مباشرة من
          الاختيارات في اللوحة.
        </p>
        <footer className="mt-3 flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <PreviewBadge tone="success">مكتمل</PreviewBadge>
            <PreviewBadge tone="error">خطأ</PreviewBadge>
          </div>
          <button
            type="button"
            onClick={() => setDialogOpen(true)}
            className="inline-flex cursor-pointer items-center gap-1 font-semibold"
            style={{
              color: "var(--color-primary)",
              fontSize: "var(--text-xs)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            فتح نافذة
            <ArrowLeft {...iconProps} aria-hidden="true" />
          </button>
        </footer>
      </article>

      <section aria-label="مثال حقل إدخال" className="space-y-1.5">
        <label
          htmlFor="preview-email"
          className="block font-semibold"
          style={{ fontSize: "var(--text-xs)" }}
        >
          البريد الإلكتروني
        </label>
        <input
          id="preview-email"
          type="email"
          placeholder="name@example.com"
          style={inputSurface}
          className="w-full outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus-ring)]"
        />
        <p style={{ color: "var(--color-muted)", fontSize: "var(--text-xs)" }}>
          لن نشارك بريدك مع أي طرف.
        </p>
      </section>

      <section aria-label="مثال الشبكة" className="space-y-1.5">
        <div className="flex items-baseline justify-between gap-2">
          <h4 style={{ fontSize: "var(--text-xs)", fontWeight: 600 }}>الشبكة</h4>
          <span
            style={{
              color: "var(--color-muted)",
              fontSize: "var(--text-xs)",
              fontFamily: "ui-monospace, monospace",
            }}
            dir="ltr"
          >
            {state.columns} × {GUTTER_PX}px
          </span>
        </div>
        <div
          aria-hidden="true"
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(${state.columns}, minmax(0, 1fr))`,
            gap: "calc(var(--gutter) / 2)",
          }}
        >
          {Array.from({ length: state.columns }).map((_, index) => (
            <span
              key={index}
              style={{
                height: 22,
                borderRadius: "var(--radius-xs)",
                backgroundColor: "var(--color-primary-soft)",
                borderWidth: "var(--border-width)",
                borderStyle: "solid",
                borderColor: "var(--color-border)",
              }}
            />
          ))}
        </div>
      </section>

      <section aria-label="عرض العناوين والنص">
        <h4
          style={{
            fontFamily: "var(--font-heading)",
            fontSize: "var(--text-xl)",
            fontWeight: 700,
            lineHeight: "var(--leading-tight)",
            letterSpacing: "var(--tracking-tight)",
          }}
        >
          عنوان القسم الرئيسي
        </h4>
        <p
          style={{
            color: "var(--color-muted)",
            fontSize: "var(--text-base)",
            lineHeight: "var(--leading-normal)",
            marginTop: 4,
          }}
        >
          فقرة نصية نموذجية توضح حجم النص وارتفاع السطر وتتبع الأحرف والخط
          المعتمد للقراءة الطويلة.
        </p>
      </section>

      {dialogOpen ? (
        <div
          role="presentation"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          style={{ backgroundColor: "var(--color-scrim)" }}
          onClick={(event) => {
            if (event.target === event.currentTarget) setDialogOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="preview-dialog-title"
            style={dialogSurface}
            className="w-full max-w-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <h4
                id="preview-dialog-title"
                style={{
                  fontFamily: "var(--font-heading)",
                  fontSize: "var(--text-lg)",
                  fontWeight: 700,
                }}
              >
                نافذة منبثقة
              </h4>
              <button
                type="button"
                aria-label="إغلاق النافذة"
                onClick={() => setDialogOpen(false)}
                style={{
                  color: "var(--color-muted)",
                  borderRadius: "var(--radius-sm)",
                }}
                className="inline-flex cursor-pointer items-center justify-center"
              >
                <X {...iconProps} aria-hidden="true" />
              </button>
            </div>
            <p
              style={{
                color: "var(--color-muted)",
                fontSize: "var(--text-sm)",
                lineHeight: "var(--leading-normal)",
                marginTop: 8,
              }}
            >
              سطح علوي بظل وحواف واضحة. أغلق بـ Escape أو بالضغط خارج النافذة.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <PreviewActionButton
                styleKey="ghost"
                sizeKey={state.buttonSize}
                onClick={() => setDialogOpen(false)}
              >
                إلغاء
              </PreviewActionButton>
              <PreviewActionButton
                styleKey={state.buttonStyle}
                sizeKey={state.buttonSize}
                onClick={() => setDialogOpen(false)}
              >
                تأكيد
              </PreviewActionButton>
            </div>
          </div>
        </div>
      ) : null}

      <p
        className="text-center"
        style={{
          color: "var(--color-muted)",
          fontSize: "var(--text-xs)",
          borderTop: "1px solid var(--color-border)",
          paddingTop: "var(--space-3)",
        }}
      >
        {state.colorMode === "dark" ? "الوضع الداكن" : "الوضع الفاتح"} · حاوية{" "}
        {state.container}px · {state.columns} عمود · {state.direction.toUpperCase()}
      </p>
    </div>
  );
}
