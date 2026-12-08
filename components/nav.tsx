"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useScroll } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { nav, site } from "@/content/site";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const STYLES = [
  { id: "classic", label: "经典", href: "/" },
  { id: "sketch", label: "手绘", href: "/sketch" },
  { id: "seasons", label: "四季", href: "/seasons" },
] as const;

/** 全站通栏导航：首屏通透无框，滚动后渐显细线磨砂；三风格分段式切换替代旧按钮。 */
export function Nav() {
  const pathname = usePathname();
  const sketch = pathname === "/sketch";
  const seasons = pathname === "/seasons";
  const activeStyle = sketch ? "sketch" : seasons ? "seasons" : "classic";
  const basePath = sketch ? "/sketch" : seasons ? "/seasons" : "/";
  const sectionHref = (href: string) =>
    sketch
      ? href.replace("/#", "/sketch#")
      : seasons
        ? href.replace("/#", "/seasons#")
        : href;

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const menuRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 48rem)");
    const onChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const links = menuRef.current?.querySelectorAll<HTMLAnchorElement>("a[href]");
      if (!links?.length) return;
      if (event.shiftKey && document.activeElement === buttonRef.current) {
        event.preventDefault();
        links[links.length - 1].focus();
      } else if (event.shiftKey && document.activeElement === links[0]) {
        event.preventDefault();
        buttonRef.current?.focus();
      } else if (!event.shiftKey && document.activeElement === links[links.length - 1]) {
        event.preventDefault();
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <>
      <header
        data-sketch={sketch || undefined}
        data-seasons={seasons || undefined}
        className={`site-header fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-300 edge ${
          scrolled
            ? "border-b border-line/80 bg-paper/82 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div className="relative mx-auto flex h-16 max-w-[1600px] items-center justify-between gap-3">
          {!reduce && scrolled && (
            <motion.span
              aria-hidden
              className="absolute inset-x-0 -bottom-px h-px origin-left bg-accent/70"
              style={{ scaleX: scrollYProgress }}
            />
          )}

          {/* Brand wordmark */}
          <Link
            href={basePath}
            onClick={() => setOpen(false)}
            className="group flex h-10 shrink-0 items-center rounded-sm pr-1"
            aria-label={`${site.name} — 首页`}
          >
            <span className="font-display text-[1.95rem] italic leading-none tracking-[-0.03em] text-ink">
              zero<span className="text-accent">.</span>
            </span>
          </Link>

          {/* Desktop chapter navigation */}
          <nav aria-label="桌面导航" className="hidden items-center gap-1 md:flex">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={sectionHref(item.href)}
                className="group relative px-4 py-2 text-sm text-ink/72 transition-colors duration-200 hover:text-ink"
              >
                {item.label}
                <span className="absolute inset-x-4 bottom-1 h-px origin-left scale-x-0 bg-accent transition-transform duration-300 group-hover:scale-x-100" />
              </Link>
            ))}
          </nav>

          {/* Right cluster: refined 3-edition segmented switcher + links */}
          <div className="flex items-center gap-2 sm:gap-3">
            <nav
              aria-label="首页风格"
              className="inline-flex items-center rounded-full border border-line/90 bg-paper/65 p-0.5 backdrop-blur-md"
            >
              {STYLES.map((style) => {
                const isActive = style.id === activeStyle;
                return (
                  <Link
                    key={style.id}
                    href={style.href}
                    onClick={() => setOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={`relative rounded-full px-2.5 py-1 text-xs transition-colors duration-200 sm:px-3 ${
                      isActive ? "text-paper" : "text-muted hover:text-ink"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-style-pill"
                        transition={
                          reduce
                            ? { duration: 0 }
                            : { type: "spring", stiffness: 420, damping: 34 }
                        }
                        className="absolute inset-0 rounded-full bg-ink"
                      />
                    )}
                    <span className="relative z-10">{style.label}</span>
                  </Link>
                );
              })}
            </nav>

            <a
              href={site.links[0].href}
              target="_blank"
              rel="noreferrer"
              className="hidden px-1.5 py-2 text-sm text-ink/72 transition-colors duration-200 hover:text-accent lg:inline-block"
            >
              GitHub ↗
            </a>
            <a
              href={`mailto:${site.email}`}
              aria-label="发邮件 / Email"
              className="hidden size-9 place-items-center rounded-full text-ink/80 transition-colors duration-200 hover:bg-ink/8 hover:text-ink sm:grid"
            >
              <svg
                viewBox="0 0 24 24"
                className="size-[17px]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                aria-hidden
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>
            </a>
            <button
              ref={buttonRef}
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? "关闭菜单" : "打开菜单"}
              className="grid size-9 place-items-center rounded-full text-ink transition-colors duration-200 hover:bg-ink/8 md:hidden"
            >
              <span className="relative block h-2.5 w-4">
                <span
                  className={`absolute left-0 h-px w-4 bg-current transition-transform duration-300 ${
                    open ? "top-1/2 rotate-45" : "top-0"
                  }`}
                />
                <span
                  className={`absolute left-0 h-px w-4 bg-current transition-transform duration-300 ${
                    open ? "top-1/2 -rotate-45" : "bottom-0"
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            ref={menuRef}
            id="site-menu"
            aria-label="移动端导航"
            className="dark-surface fixed inset-0 z-40 flex flex-col justify-end bg-curtain pb-12 pt-28 text-on-curtain edge"
            initial={reduce ? false : { clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={reduce ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: reduce ? 0 : 0.45, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {nav.map((item, index) => (
                <motion.li
                  key={item.href}
                  initial={reduce ? false : { opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: reduce ? 0 : 0.12 + index * 0.05,
                    duration: reduce ? 0 : 0.4,
                  }}
                >
                  <Link
                    href={sectionHref(item.href)}
                    onClick={() => setOpen(false)}
                    className="group flex items-baseline gap-5 py-4"
                  >
                    <span className="font-display text-5xl transition-transform duration-500 group-hover:translate-x-2">
                      {item.label}
                    </span>
                    <span className="ml-auto text-sm opacity-60">
                      {item.en} →
                    </span>
                  </Link>
                </motion.li>
              ))}
            </ul>
            <a
              href={`mailto:${site.email}`}
              className="mt-8 inline-block text-sm opacity-70 transition-opacity hover:opacity-100"
            >
              {site.email}
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
