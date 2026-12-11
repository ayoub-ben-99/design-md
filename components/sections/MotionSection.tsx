"use client";

import { Zap } from "lucide-react";
import { useDesign } from "@/context/DesignContext";
import { MOTION_OPTIONS } from "@/lib/presets";
import { SectionShell } from "@/components/ui/SectionShell";
import { ControlRow } from "@/components/ui/ControlRow";
import { RadioCardGroup } from "@/components/ui/RadioCardGroup";
import type { MotionKey } from "@/types/design";

const DEMO_OFFSETS: Record<MotionKey, string> = {
  none: "translateX(0)",
  subtle: "translateX(7px)",
  moderate: "translateX(15px)",
  expressive: "translateX(26px) scale(1.18)",
};

export function MotionSection({
  index,
  iconSize,
  stroke,
}: {
  index: number;
  iconSize: number;
  stroke: number;
}) {
  const { state, dispatch } = useDesign();
  const active = MOTION_OPTIONS.find((option) => option.key === state.motion) ?? MOTION_OPTIONS[2];

  return (
    <SectionShell
      id="motion"
      index={index}
      title="الحركة"
      description="كل مستوى له مدة وتسارع محددان، وتُكتب القيم كما هي في ملف design.md."
      icon={<Zap size={iconSize} strokeWidth={stroke} aria-hidden="true" />}
    >
      <RadioCardGroup<MotionKey>
        legend="اختر مستوى الحركة"
        name="motion"
        options={MOTION_OPTIONS.map((option) => ({
          value: option.key,
          label: option.label,
          description: `${option.duration}ms`,
          preview: (
            <span
              className="relative flex h-8 items-center overflow-hidden rounded-[6px] border border-app-border bg-app-muted-bg/80 px-2"
            >
              <span className="absolute inset-y-0 start-2 flex w-px items-center">
                <span className="h-3 w-px bg-app-border-strong" />
              </span>
              <span
                className={
                  option.key === "none"
                    ? "block h-2 w-8 rounded-full bg-app-muted"
                    : "block h-2 w-2 rounded-full bg-app-primary"
                }
                style={
                  option.key === "none"
                    ? undefined
                    : {
                        animation: `motion-demo ${Math.max(option.duration, 300)}ms ${option.ease} infinite alternate`,
                        ["--motion-demo-end" as string]: DEMO_OFFSETS[option.key],
                      }
                }
              />
            </span>
          ),
        }))}
        value={state.motion}
        onChange={(value) => dispatch({ type: "setMotion", value })}
        columns={2}
      />

      <ControlRow label="القيم المحفوظة" action={<span className="font-mono">--duration / --ease</span>}>
        <div
          className="space-y-1 border border-app-border bg-app-muted-bg/60 px-3 py-2 font-mono text-[11px] text-app-text"
          style={{ borderRadius: "var(--app-radius-control)" }}
          dir="ltr"
        >
          <p>
            <span className="text-app-muted">duration:</span> {active.duration}ms
          </p>
          <p className="break-all">
            <span className="text-app-muted">ease:</span> {active.ease}
          </p>
          <p>
            <span className="text-app-muted">gsap:</span> {active.gsapEase} · stagger {active.stagger}s
          </p>
        </div>
      </ControlRow>

    </SectionShell>
  );
}
