import { site, projects } from "@/content/site";
import { Featured } from "@/components/featured";
import { Stitch } from "@/components/stitches";
import styles from "./page.module.css";

const emblems = {
  bloodline: "pulse",
  zerolane: "orbit",
  "zero-terminal": "terminal",
  "zero-rex": "rex",
  "zero-kiroween": "moon",
  "herdr-dev": "panes",
  catgpt: "chat",
  zero_status: "signal",

  "life-decision": "compass",
  "zero-bot": "bot",
  "zero-api-key": "key",
  "agent-sweep": "sweep",
  baton: "baton",
  "zero-notice": "bell",
  "meow-wall": "cat",
  "zero-jev": "prism",
} as const;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  url: site.url,
  sameAs: site.links.map((l) => l.href),
};

export default function Home() {
  return (
    <main id="top" className={styles.home}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <section className={styles.wrap}>
        <header>
          <div aria-label="zero" role="img">
            <span>
              <Stitch text="z" />
            </span>
            <Stitch text="zero" />
          </div>
          <nav>
            <a href="#work">Work</a>
            <a href="#about">About</a>
            <a href={site.links[0].href}>GitHub</a>
          </nav>
        </header>
        <h1 aria-label={site.taglineEn}>
          <Stitch text="Small tools." />
          <Stitch text="Real leverage." />
        </h1>
        <Featured />
      </section>
      <section id="work" className={styles.red}>
        <div className={styles.wrap}>
          <h2 aria-label="Work">
            <Stitch text="Work" />
          </h2>
          <div className={styles.catalog}>
            {projects.map((p) => (
              <article key={p.slug}>
                <div className={styles.emblem}>
                  <Stitch
                    icon={emblems[p.slug as keyof typeof emblems] ?? "terminal"}
                  />
                </div>
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.summary}</p>
                  <div>
                    {p.url && <a href={p.url}>Visit ↗</a>}
                    {p.repo && <a href={p.repo}>GitHub ↗</a>}
                    {!p.repo && p.status}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <footer id="about" className={styles.wrap}>
        <h2 aria-label="About">
          <Stitch text="About" />
        </h2>
        <strong>{site.tagline}</strong>
        {site.about.map((line) => (
          <p key={line}>{line.replaceAll("*", "")}</p>
        ))}
        <div id="contact">
          <a href={`mailto:${site.email}`}>{site.email}</a>
          <a href={site.links[0].href}>GitHub ↗</a>
          <a href="#top">Top ↑</a>
        </div>
      </footer>
    </main>
  );
}
