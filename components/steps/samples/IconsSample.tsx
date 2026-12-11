"use client";

import {
  ArrowRight,
  Bell,
  Check,
  Copy,
  Download,
  Heart,
  Search,
  Settings,
} from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { useI18n } from "@/context/I18nContext";
import { SampleCanvas, SampleFrame } from "@/components/steps/samples/SampleFrame";

const ICONS = [Search, Bell, Settings, Download, Copy, Check, Heart, ArrowRight] as const;

/** Result sample for the icon step: the Lucide set at the chosen stroke/size. */
export function IconsSample() {
  const { state } = useDesign();
  const { t } = useI18n();

  return (
    <SampleFrame
      label={t.steps.sampleIcons}
      token={`${state.iconSize}px · ${state.iconStroke}`}
    >
      <SampleCanvas>
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-8">
          {ICONS.map((Icon, index) => (
            <li
              key={index}
              className="flex aspect-square items-center justify-center"
              style={{
                backgroundColor: index === 0 ? "var(--color-primary-soft)" : "var(--color-surface)",
                color: index === 0 ? "var(--color-primary)" : "var(--color-text)",
                border: "1px solid var(--color-border)",
                borderRadius: "var(--radius-sm)",
              }}
            >
              <Icon
                size={state.iconSize}
                strokeWidth={state.iconStroke}
                aria-hidden="true"
              />
            </li>
          ))}
        </ul>
        <p
          className="mt-2 text-[10px]"
          style={{ color: "var(--color-muted)" }}
        >
          Lucide · {t.preview.iconButton}
        </p>
      </SampleCanvas>
    </SampleFrame>
  );
}
