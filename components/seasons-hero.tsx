"use client";

import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useRef } from "react";
import { site } from "@/content/site";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { HeroSeasonCanvas } from "./hero-season-canvas";
import { SeasonAlmanac } from "./season-almanac";

const ease = [0.76, 0, 0.24, 1] as const;

/** 四季版首屏通栏：全幅四季 WebGL 程序化画布 + 字标 + 节气色标地平线 */
export function SeasonsHero() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", "22%"]);
  const letters = site.name.split("");

  const buttonX = useMotionValue(0);
  const buttonY = useMotionValue(0);
  const springX = useSpring(buttonX, { stiffness: 220, damping: 20 });
  const springY = useSpring(buttonY, { stiffness: 220, damping: 20 });

  return (
    <section
      ref={ref}
      className="relative flex min-h-dvh w-full flex-col justify-end overflow-hidden"
    >
      <HeroSeasonCanvas />

      <div className="relative z-10 mx-auto flex min-h-dvh w-full max-w-[1600px] flex-col justify-end pb-9 pt-28 edge">
        <motion.div style={reduce ? undefined : { y }} className="mt-auto">
          <h1 className="sr-only">{site.name}</h1>
          <p
            aria-hidden
            className="flex select-none font-display leading-[0.8] tracking-[-0.045em] text-[clamp(6.75rem,31vw,26rem)] text-ink"
          >
            {letters.map((letter, i) => (
              <span
                key={i}
                className={`inline-block overflow-hidden pb-[0.06em] ${
                  i === letters.length - 1 ? "pr-[0.12em]" : ""
                }`}
              >
                <motion.span
                  data-motion-reveal
                  className={`inline-block ${
                    i === letters.length - 1 ? "italic text-accent" : ""
                  }`}
                  initial={reduce ? false : { y: "105%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    duration: 0.75,
                    delay: reduce ? 0 : 0.1 + i * 0.045,
                    ease,
                  }}
                >
                  {letter}
                </motion.span>
              </span>
            ))}
          </p>
        </motion.div>

        <motion.div
          data-motion-reveal
          className="mt-8 grid items-end gap-8 border-t border-line/85 pt-6 md:grid-cols-12"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            delay: reduce ? 0 : 0.35,
            duration: 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <div className="flex min-w-0 flex-col gap-5 md:col-span-7">
            <div>
              <p className="font-display text-[clamp(1.55rem,2.9vw,2.65rem)] leading-[1.24] tracking-tight text-ink">
                {site.tagline}
              </p>
              <p className="mt-2 text-sm text-muted">
                {site.taglineEn}
              </p>
            </div>
            <div>
              <motion.a
                href="#work"
                style={reduce ? undefined : { x: springX, y: springY }}
                onPointerMove={(event) => {
                  if (reduce || event.pointerType !== "mouse") return;
                  const bounds = event.currentTarget.getBoundingClientRect();
                  buttonX.set((event.clientX - bounds.left - bounds.width / 2) * 0.08);
                  buttonY.set((event.clientY - bounds.top - bounds.height / 2) * 0.11);
                }}
                onPointerLeave={() => {
                  buttonX.set(0);
                  buttonY.set(0);
                }}
                className="group inline-flex min-h-11 items-center gap-3 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-paper transition-colors duration-200 hover:bg-accent hover:text-on-accent"
              >
                浏览精选作品
                <span className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </motion.a>
            </div>
          </div>

          <div className="min-w-0 md:col-span-5 md:flex md:justify-end">
            <SeasonAlmanac />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
