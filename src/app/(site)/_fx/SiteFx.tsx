"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import s from "./fx.module.css";

const COVER_MS = 520;
const SAFETY_MS = 3000;

/**
 * Site-wide motion layer: a navy curtain between internal pages, and a custom cursor
 * (fine pointers only) that grows and shows a label over anything with data-cursor.
 */
export function SiteFx() {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const pending = useRef<number | null>(null);

  // Reveal once the new route has rendered.
  useEffect(() => {
    const el = curtain.current;
    if (!el || el.dataset.state !== "cover") return;
    if (pending.current) window.clearTimeout(pending.current);
    requestAnimationFrame(() => (el.dataset.state = "reveal"));
    const t = window.setTimeout(() => (el.dataset.state = "idle"), 700);
    return () => window.clearTimeout(t);
  }, [pathname]);

  // Intercept internal link clicks.
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      const norm = (p: string) => p.replace(/\/$/, "");
      if (norm(url.pathname) === norm(location.pathname)) return; // hash / same page
      if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api")) return;
      const el = curtain.current;
      if (!el) return;
      // Capture phase: run before next/link's own handler, and keep it from navigating instantly.
      e.preventDefault();
      e.stopPropagation();
      el.dataset.state = "cover";
      const href = url.pathname + url.search + url.hash;
      window.setTimeout(() => router.push(href), COVER_MS);
      pending.current = window.setTimeout(() => (el.dataset.state = "idle"), SAFETY_MS);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // Cursor.
  useEffect(() => {
    const el = dot.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;
    document.documentElement.dataset.fxCursor = "";
    let x = innerWidth / 2,
      y = innerHeight / 2,
      cx = x,
      cy = y,
      raf = 0;
    const label = el.querySelector("span");
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      el.dataset.show = "";
      const t = (e.target as Element | null)?.closest?.("[data-cursor], a, button, input, textarea, select, label");
      const text = t?.getAttribute("data-cursor") ?? "";
      el.dataset.mode = !t ? "" : text ? "label" : t.matches("input, textarea, select") ? "text" : "link";
      if (label && label.textContent !== text) label.textContent = text;
    };
    const leave = () => delete el.dataset.show;
    const tick = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      delete document.documentElement.dataset.fxCursor;
    };
  }, []);

  return (
    <>
      <div ref={curtain} className={s.curtain} data-state="idle" aria-hidden>
        <span className={s.curtainMark}>ATCON</span>
      </div>
      <div ref={dot} className={s.cursor} aria-hidden>
        <span />
      </div>
    </>
  );
}
