/**
 * Atcon — replacement site nav for Framer pages.
 *
 * The accompanying stylesheet hides Framer's React-owned <nav> elements.
 * This script injects our own pill nav as a sibling of Framer's root so
 * Framer's SPA router never sees clicks on it — plain <a href> = real
 * browser navigation, no React in the loop.
 */
(() => {
  "use strict";

  if (typeof window === "undefined" || typeof document === "undefined") return;

  const LINKS = [
    { href: "/", label: "HOME" },
    { href: "/insights/", label: "INSIGHTS" },
    { href: "/career/", label: "CAREER" },
    { href: "/contact-us/", label: "CONTACT US" },
  ];

  function normalize(path) {
    if (!path) return "/";
    const trimmed = path.replace(/\/+$/, "");
    return trimmed === "" ? "/" : trimmed;
  }

  function build() {
    const here = normalize(window.location.pathname);

    const header = document.createElement("header");
    header.id = "atcon-nav";
    header.setAttribute("role", "banner");

    const inner = document.createElement("div");
    inner.className = "atcon-nav__inner";

    const brand = document.createElement("a");
    brand.className = "atcon-nav__brand";
    brand.href = "/";
    brand.setAttribute("aria-label", "Atcon home");
    const brandImg = document.createElement("img");
    brandImg.src = "/assets/atcon-logo.svg";
    brandImg.alt = "Atcon";
    brandImg.width = 131;
    brandImg.height = 22;
    brand.appendChild(brandImg);

    const navList = document.createElement("nav");
    navList.className = "atcon-nav__links";
    navList.setAttribute("aria-label", "Primary");

    for (const item of LINKS) {
      const a = document.createElement("a");
      a.href = item.href;
      a.textContent = item.label;
      if (normalize(item.href) === here) {
        a.setAttribute("aria-current", "page");
      }
      navList.appendChild(a);
    }

    const cta = document.createElement("a");
    cta.className = "atcon-nav__cta";
    cta.href = "/contact-us/";
    cta.textContent = "Let’s talk";

    inner.appendChild(brand);
    inner.appendChild(navList);
    inner.appendChild(cta);
    header.appendChild(inner);

    // Belt-and-braces: force a hard navigation on every link. Framer's
    // SPA router shouldn't be able to reach these (they live outside
    // [data-framer-root]) but if anything ever attaches a window-level
    // click handler, this preempts it.
    header.addEventListener(
      "click",
      (e) => {
        const link = e.target && e.target.closest && e.target.closest("a[href]");
        if (!link || !header.contains(link)) return;
        const href = link.getAttribute("href");
        if (!href) return;
        e.preventDefault();
        e.stopPropagation();
        window.location.assign(href);
      },
      true,
    );

    return header;
  }

  function install() {
    if (document.getElementById("atcon-nav")) return;
    const header = build();
    document.body.appendChild(header);
    attachHideOnScroll(header);
  }

  // Mirrors the behaviour of the React HeaderScroll component used on
  // Next.js routes: hide the bar when the user scrolls down past 80px,
  // show it again on any upward scroll.
  function attachHideOnScroll(header) {
    let lastY = window.scrollY;
    let ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY;
        if (y < 80) {
          header.classList.remove("is-hidden");
        } else if (delta > 6) {
          header.classList.add("is-hidden");
        } else if (delta < -6) {
          header.classList.remove("is-hidden");
        }
        lastY = y;
        ticking = false;
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", install, { once: true });
  } else {
    install();
  }
})();
