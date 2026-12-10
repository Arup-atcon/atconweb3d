import s from "./landing.module.css";

/** Background still for the dark automation chapter. */
export function DarkVideo({ src, alt = "" }: { src: string; alt?: string }) {
  return (
    <picture>
      <source media="(max-width: 899.98px)" srcSet={src.replace(".webp", "-sm.webp")} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className={s.darkMedia} src={src} alt={alt} loading="lazy" width={2400} height={1340} />
    </picture>
  );
}
