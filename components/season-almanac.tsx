"use client";

import { motion } from "motion/react";
import { SEASON_ORDER, SEASONS } from "@/lib/seasons";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useSeason } from "./season-provider";

/**
 * 节气色标（Editorial Four-Seasons Almanac）
 * 以自然色卡标本的形式呈现春夏秋冬，而非传统的“切换主题”按钮。
 */
export function SeasonAlmanac({
  compact = false,
  onCurtain = false,
  className = "",
}: {
  compact?: boolean;
  onCurtain?: boolean;
  className?: string;
}) {
  const { season, spec, setSeason } = useSeason();
  const reduce = useReducedMotion();

  const activeText = onCurtain ? "text-on-curtain" : "text-ink";
  const idleText = onCurtain
    ? "text-on-curtain/55 hover:text-on-curtain"
    : "text-muted hover:text-ink";
  const captionText = onCurtain ? "text-on-curtain/65" : "text-muted";
  const swatchBorder = onCurtain ? "border-white/15" : "border-line/80";

  return (
    <div
      className={`flex flex-col ${compact ? "items-start gap-2.5" : "items-start gap-3 md:items-end"} ${className}`}
    >
      <div
        role="radiogroup"
        aria-label="四季节气色标"
        className="flex items-center gap-5 sm:gap-6"
      >
        {SEASON_ORDER.map((id) => {
          const item = SEASONS[id];
          const active = id === season;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${item.zh} ${item.en} · ${item.paletteName}`}
              onClick={() => setSeason(id)}
              className={`group relative cursor-pointer pb-2 text-sm tracking-[0.06em] transition-colors duration-200 ${
                active ? activeText : idleText
              }`}
            >
              <span className="font-display text-lg leading-none">{item.zh}</span>
              {!compact && (
                <span className="ml-1.5 hidden text-[13px] opacity-75 sm:inline">
                  {item.en}
                </span>
              )}
              {active && (
                <motion.span
                  layoutId={compact ? "season-rail-footer" : "season-rail-hero"}
                  transition={
                    reduce
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 360, damping: 32 }
                  }
                  className="absolute inset-x-0 bottom-0 h-[1.5px] bg-accent"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* 3-pigment nature specimen bar inspired by NT color cards */}
      <div
        className={`flex items-center gap-3 ${compact ? "" : "md:flex-row-reverse"}`}
      >
        <span
          aria-hidden="true"
          className={`flex h-2 w-24 overflow-hidden border ${swatchBorder}`}
        >
          {spec.swatches.map((hex) => (
            <span
              key={hex}
              className="h-full flex-1 transition-colors duration-500"
              style={{ backgroundColor: hex }}
            />
          ))}
        </span>
        <span className={`font-mono text-[13px] tracking-[0.04em] ${captionText}`}>
          {spec.code} · {spec.paletteName}
        </span>
      </div>
    </div>
  );
}
