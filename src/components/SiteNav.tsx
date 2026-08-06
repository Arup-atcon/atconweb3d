"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const norm = (p: string) => p.replace(/\/+$/, "") || "/";

// Route-aware nav links: highlights the item matching the current path (used in
// both the site header and footer). Replaces the previously hardcoded active state.
export function SiteNav({
  links,
  activeClass = "active",
}: {
  links: { href: string; label: string }[];
  activeClass?: string;
}) {
  const pathname = usePathname();
  const current = norm(pathname || "/");
  return (
    <>
      {links.map((link, i) => (
        <Link
          key={`${link.href}-${i}`}
          href={link.href}
          className={norm(link.href) === current ? activeClass : ""}
          aria-current={norm(link.href) === current ? "page" : undefined}
        >
          {link.label}
        </Link>
      ))}
    </>
  );
}
