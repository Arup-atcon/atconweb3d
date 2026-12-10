import t from "../_ti/ti.module.css";
import { closing } from "./content";
import p from "./pg.module.css";

/** Full-bleed closing band shared by the inner pages. Motion comes from the page's <Motion /> layer. */
export function Closing() {
  return (
    <section className={`${p.closing} ${t.onDark}`} aria-labelledby="closing-h">
      <div className={p.closingMedia}>
        <picture>
          <source media="(max-width: 899.98px)" srcSet={closing.image.sm} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={closing.image.src} alt="" loading="lazy" data-parallax="8" />
        </picture>
      </div>
      <div className={p.closingInner}>
        <span className={t.label}>{closing.label}</span>
        <h2 id="closing-h" className={p.closingTitle} data-split>
          {closing.heading}
        </h2>
        <p className={p.closingBody}>{closing.body}</p>
        <a className={t.btnLime} href={closing.cta.href} data-cursor="Go">
          <span>{closing.cta.label}</span>
          <i aria-hidden>→</i>
        </a>
      </div>
    </section>
  );
}
