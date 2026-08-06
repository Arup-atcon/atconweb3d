"use client";

import { useEffect } from "react";

/**
 * ATCON admin UX — mounted via admin.components.providers.
 *
 * Light-weight only:
 *  1. Password show/hide on login fields
 *  2. Friendlier slug field copy
 *  3. Strip leftover training tip DOM
 *  4. Live-preview: resizable form|preview split + scale-to-fit the device
 *     frame so Desktop 1280×800 is fully visible (not a clipped strip)
 *
 * Guard rails vs previous freeze:
 *  - No 1.2s polling
 *  - Never rewrite live-preview width/height form values
 *  - ResizeObserver only (not a body MutationObserver storm)
 *  - Debounced one-shot DOM work
 */
export default function AdminEnhancements({
  children,
}: {
  children?: React.ReactNode;
}) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const EYE_OPEN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    const EYE_OFF = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

    const decoratePasswordInput = (input: HTMLInputElement) => {
      if (input.dataset.atconPwDecorated === "true") return;
      input.dataset.atconPwDecorated = "true";

      let wrap = input.closest(".atcon-pw-wrap") as HTMLElement | null;
      if (!wrap) {
        wrap = document.createElement("span");
        wrap.className = "atcon-pw-wrap";
        const parent = input.parentNode;
        if (!parent) return;
        parent.insertBefore(wrap, input);
        wrap.appendChild(input);
      }

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "atcon-pw-toggle";
      toggle.setAttribute("aria-label", "Show password");
      toggle.setAttribute("tabindex", "0");
      toggle.innerHTML = EYE_OPEN;

      toggle.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const showing = input.type === "text";
        if (showing) {
          input.type = "password";
          toggle.innerHTML = EYE_OPEN;
          toggle.setAttribute("aria-label", "Show password");
          input.removeAttribute("data-atcon-pw");
        } else {
          input.type = "text";
          toggle.innerHTML = EYE_OFF;
          toggle.setAttribute("aria-label", "Hide password");
          input.setAttribute("data-atcon-pw", "true");
        }
      });

      wrap.appendChild(toggle);
    };

    const scanPasswordInputs = () => {
      document
        .querySelectorAll<HTMLInputElement>(
          'input[type="password"]:not([data-atcon-pw-decorated="true"])',
        )
        .forEach(decoratePasswordInput);
    };

    const friendlySlugHints = () => {
      document
        .querySelectorAll<HTMLElement>(".field-description")
        .forEach((el) => {
          const t = el.textContent?.trim().toLowerCase() ?? "";
          if (
            t.includes("auto-generated") &&
            el.dataset.atconHinted !== "true"
          ) {
            el.dataset.atconHinted = "true";
            el.textContent =
              "Auto-filled from the title — you can edit it before publishing.";
          }
        });
    };

    const stripEditGuides = () => {
      document
        .querySelectorAll(".atcon-edit-guide")
        .forEach((el) => el.remove());
    };

    /* ── Live preview split + fit ───────────────────────────────────────── */

    const LP_SPLIT_KEY = "atcon-lp-form-pct";
    const clampPct = (n: number) => Math.min(70, Math.max(28, n));

    const applySplitPct = (pct: number) => {
      const formPct = clampPct(pct);
      document.documentElement.style.setProperty(
        "--atcon-form-pct",
        `${formPct}%`,
      );
      document.documentElement.style.setProperty(
        "--atcon-preview-pct",
        `${100 - formPct}%`,
      );
      try {
        localStorage.setItem(LP_SPLIT_KEY, String(Math.round(formPct)));
      } catch {
        /* ignore */
      }
    };

    try {
      const saved = Number(localStorage.getItem(LP_SPLIT_KEY));
      if (saved >= 28 && saved <= 70) applySplitPct(saved);
      else applySplitPct(38); // more room for preview by default
    } catch {
      applySplitPct(38);
    }

    /** Scale device frame to fit pane width so Desktop 1280 isn’t half-cut. */
    const fitLivePreview = () => {
      document
        .querySelectorAll<HTMLElement>(".live-preview-window__main")
        .forEach((main) => {
          const iframe =
            main.querySelector<HTMLIFrameElement>("iframe") ||
            main.querySelector<HTMLIFrameElement>(".live-preview-iframe");
          if (!iframe) return;

          // Prefer Payload’s device stage (direct flex child), else the iframe host
          const stage =
            (iframe.closest(".iframe-loader") as HTMLElement | null) ||
            (iframe.parentElement as HTMLElement | null) ||
            iframe;

          const pad = 24;
          const avail = Math.max(0, main.clientWidth - pad);
          const deviceW =
            Number(iframe.getAttribute("width")) ||
            iframe.offsetWidth ||
            Number(getComputedStyle(iframe).width.replace("px", "")) ||
            1280;
          const deviceH =
            Number(iframe.getAttribute("height")) ||
            iframe.offsetHeight ||
            Number(getComputedStyle(iframe).height.replace("px", "")) ||
            800;

          if (avail < 80 || deviceW < 80) return;

          const scale = Math.min(1, avail / deviceW);
          stage.dataset.atconLpScaled = "1";
          stage.style.transformOrigin = "top left";
          stage.style.transform = `scale(${scale})`;
          // Collapse the scaled-away box so the pane height/width stay tight
          stage.style.width = `${deviceW}px`;
          if (deviceH > 0) stage.style.height = `${deviceH}px`;
          const parent = stage.parentElement;
          if (parent && parent !== main) {
            parent.style.width = `${Math.round(deviceW * scale)}px`;
            parent.style.height = `${Math.round(deviceH * scale)}px`;
            parent.style.overflow = "hidden";
          }
          // Keep main scrollable when height still exceeds the pane
          main.style.justifyContent = "flex-start";
          main.style.alignItems = "flex-start";
        });
    };

    const ensureSplitHandle = () => {
      document
        .querySelectorAll<HTMLElement>(
          ".collection-edit__main-wrapper, .global-edit__main-wrapper",
        )
        .forEach((wrap) => {
          const lp = wrap.querySelector(
            ".live-preview-window--is-live-previewing",
          ) as HTMLElement | null;

          // Preview off: remove resizer + split class so form is full width
          if (!lp) {
            wrap.classList.remove("atcon-lp-split");
            wrap
              .querySelectorAll(":scope > .atcon-lp-resizer")
              .forEach((el) => el.remove());
            return;
          }

          wrap.classList.add("atcon-lp-split");
          if (wrap.querySelector(":scope > .atcon-lp-resizer")) return;

          const resizer = document.createElement("div");
          resizer.className = "atcon-lp-resizer";
          resizer.setAttribute("role", "separator");
          resizer.setAttribute("aria-orientation", "vertical");
          resizer.setAttribute("aria-label", "Resize editor and preview");
          resizer.tabIndex = 0;

          wrap.insertBefore(resizer, lp);

          let dragging = false;
          const onPointerDown = (e: PointerEvent) => {
            if (e.button !== 0 && e.pointerType === "mouse") return;
            dragging = true;
            resizer.setPointerCapture(e.pointerId);
            document.body.classList.add("atcon-lp-resizing");
            e.preventDefault();
          };
          const onPointerMove = (e: PointerEvent) => {
            if (!dragging) return;
            const rect = wrap.getBoundingClientRect();
            if (rect.width < 40) return;
            applySplitPct(((e.clientX - rect.left) / rect.width) * 100);
            fitLivePreview();
          };
          const onPointerUp = (e: PointerEvent) => {
            if (!dragging) return;
            dragging = false;
            try {
              resizer.releasePointerCapture(e.pointerId);
            } catch {
              /* ignore */
            }
            document.body.classList.remove("atcon-lp-resizing");
            fitLivePreview();
          };
          const onKey = (e: KeyboardEvent) => {
            const cur = Number(
              getComputedStyle(document.documentElement)
                .getPropertyValue("--atcon-form-pct")
                .replace("%", "") || "38",
            );
            if (e.key === "ArrowLeft") {
              applySplitPct(cur - 2);
              fitLivePreview();
              e.preventDefault();
            } else if (e.key === "ArrowRight") {
              applySplitPct(cur + 2);
              fitLivePreview();
              e.preventDefault();
            }
          };

          resizer.addEventListener("pointerdown", onPointerDown);
          resizer.addEventListener("pointermove", onPointerMove);
          resizer.addEventListener("pointerup", onPointerUp);
          resizer.addEventListener("pointercancel", onPointerUp);
          resizer.addEventListener("keydown", onKey);
          resizer.addEventListener("dblclick", () => {
            applySplitPct(38);
            fitLivePreview();
          });
        });
    };

    const ro = new ResizeObserver(() => {
      fitLivePreview();
    });
    ro.observe(document.documentElement);

    const attachMainObservers = () => {
      document
        .querySelectorAll(".live-preview-window__main")
        .forEach((el) => ro.observe(el));
    };

    const runLightPass = () => {
      scanPasswordInputs();
      friendlySlugHints();
      stripEditGuides();
      ensureSplitHandle();
      attachMainObservers();
      fitLivePreview();
    };

    runLightPass();

    // Debounced childList observer — not continuous style thrash
    let debounceTimer: number | null = null;
    const observer = new MutationObserver(() => {
      if (debounceTimer != null) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(() => {
        debounceTimer = null;
        runLightPass();
      }, 200);
    });
    observer.observe(document.body, { childList: true, subtree: true });

    window.addEventListener("resize", fitLivePreview);

    return () => {
      observer.disconnect();
      ro.disconnect();
      if (debounceTimer != null) window.clearTimeout(debounceTimer);
      window.removeEventListener("resize", fitLivePreview);
    };
  }, []);

  return <>{children}</>;
}
