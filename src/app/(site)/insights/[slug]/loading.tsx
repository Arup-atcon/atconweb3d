import styles from "./page.module.css";

export default function Loading() {
  return (
    <article className={styles.article} aria-busy="true" aria-live="polite">
      <header className={styles.hero}>
        <div className={styles.heroFallback} aria-hidden="true" />
      </header>

      <section className={styles.metaStrip}>
        <div className={styles.metaInner}>
          <div className={styles.author}>
            <div className={styles.avatar}>
              <div className={styles.avatarFallback} aria-hidden="true" />
            </div>
            <div className={styles.metaBlock}>
              <span
                style={{
                  display: "inline-block",
                  width: 120,
                  height: 14,
                  borderRadius: 4,
                  background: "#e7ecf6",
                  marginBottom: 8,
                }}
              />
              <span
                style={{
                  display: "inline-block",
                  width: 90,
                  height: 18,
                  borderRadius: 4,
                  background: "#dee5ef",
                }}
              />
            </div>
          </div>
        </div>
      </section>

      <div className={styles.body}>
        <div className={styles.bodyInner}>
          <main className={styles.content}>
            <div
              style={{
                height: 22,
                width: "100%",
                borderRadius: 6,
                background: "#e7ecf6",
                marginBottom: 12,
              }}
            />
            <div
              style={{
                height: 22,
                width: "92%",
                borderRadius: 6,
                background: "#e7ecf6",
                marginBottom: 12,
              }}
            />
            <div
              style={{
                height: 22,
                width: "78%",
                borderRadius: 6,
                background: "#e7ecf6",
                marginBottom: 48,
              }}
            />
            <div
              style={{
                aspectRatio: "16 / 9",
                width: "100%",
                borderRadius: 18,
                background:
                  "linear-gradient(120deg, #e7ecf6 0%, #eef2fa 50%, #e7ecf6 100%)",
                marginBottom: 56,
              }}
            />
            <div
              style={{
                height: 22,
                width: "100%",
                borderRadius: 6,
                background: "#e7ecf6",
                marginBottom: 12,
              }}
            />
            <div
              style={{
                height: 22,
                width: "88%",
                borderRadius: 6,
                background: "#e7ecf6",
                marginBottom: 12,
              }}
            />
            <div
              style={{
                height: 22,
                width: "70%",
                borderRadius: 6,
                background: "#e7ecf6",
                marginBottom: 48,
              }}
            />
          </main>
        </div>
      </div>
    </article>
  );
}
