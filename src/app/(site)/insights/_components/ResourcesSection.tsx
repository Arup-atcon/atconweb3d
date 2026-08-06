import styles from "./ResourcesSection.module.css";
import { ResourcesReveal } from "./ResourcesReveal";
import { listResources } from "@/lib/resources";
import { getInsightsCopy } from "@/lib/site-settings";

function ArrowIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M3.5 10.5L10.5 3.5M10.5 3.5H4.5M10.5 3.5V9.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export async function ResourcesSection({ draft = false }: { draft?: boolean }) {
  const [resources, { resources: copy }] = await Promise.all([
    listResources(),
    getInsightsCopy(),
  ]);
  return (
    <>
      <div className={styles.fadeToDark} aria-hidden="true" />
      <ResourcesReveal />
      <section
        className={styles.section}
        aria-labelledby="resources-heading"
        data-resources-section
      >
        <div className="site-container">
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <h2 id="resources-heading" className={styles.title} data-tint-anchor>
            {copy.heading}
          </h2>
          <p className={styles.lead}>{copy.lead}</p>

          <ul className={styles.grid}>
            {resources.map((r, i) => (
              <li
                key={r.href}
                className={styles.card}
                style={{ ["--stagger-index" as string]: i }}
              >
                <h3 className={styles.cardTitle}>{r.title}</h3>
                <p className={styles.cardBody}>{r.description}</p>
                <a
                  href={r.href}
                  download
                  className={styles.cta}
                  aria-label={`${copy.cardCta}: ${r.title}`}
                >
                  {copy.cardCta}
                  <ArrowIcon />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
