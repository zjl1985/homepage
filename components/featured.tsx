"use client";

import Image from "next/image";
import { useState } from "react";
import { projects } from "@/content/site";
import { Stitch } from "./stitches";
import styles from "@/app/page.module.css";

const picks = [
  ["terminal", "Tools", "zero-terminal"],
  ["bot", "Agents", "baton"],
  ["cat", "Play", "zero-kiroween"],
] as const;

const featured = picks.map(([, , slug]) =>
  projects.find((p) => p.slug === slug)!,
);

export function Featured() {
  const [active, setActive] = useState(0);

  return (
    <>
      <div className={styles.picks} role="group" aria-label="精选项目">
        {picks.map(([icon, label], i) => (
          <button
            key={icon}
            aria-pressed={i === active}
            onClick={() => setActive(i)}
          >
            <Stitch icon={icon} />
            {label}
          </button>
        ))}
      </div>
      <div className={styles.preview} aria-live="polite">
        {featured.map((project, i) => (
          <article
            key={project.slug}
            className={styles.patch}
            aria-hidden={i !== active}
            inert={i !== active}
          >
            <div>
              <h2>{project.name}</h2>
              <p>{project.summary}</p>
              {project.url && <a href={project.url}>打开项目 ↗</a>}
              <a href={project.repo}>GitHub ↗</a>
            </div>
            <Image
              loading="eager"
              src={project.cover}
              width={560}
              height={560}
              alt={project.coverAlt}
            />
          </article>
        ))}
      </div>
    </>
  );
}
