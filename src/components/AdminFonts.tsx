"use client";

import { Geist, Geist_Mono, Inter } from "next/font/google";
import { useEffect } from "react";

/**
 * Load the same typefaces as the public site so the CMS editing surface
 * (title fields, Lexical body, section labels) matches live preview / production.
 *
 * Site uses next/font Geist + Inter (privacy headings). Admin previously relied
 * on a Google Fonts URL that does not serve real Geist → UI fell back to a
 * different system sans, so editor and website looked mismatched.
 */
const geist = Geist({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-geist",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-geist-mono",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter-heading",
});

export default function AdminFonts({
  children,
}: {
  children?: React.ReactNode;
}) {
  useEffect(() => {
    const root = document.documentElement;
    const classes = [
      geist.variable,
      geistMono.variable,
      inter.variable,
      "atcon-site-fonts",
    ];
    root.classList.add(...classes);
    // Publish real family names for SCSS tokens (next/font generates scoped names)
    root.style.setProperty(
      "--font-sans",
      `${geist.style.fontFamily}, ui-sans-serif, system-ui, sans-serif`,
    );
    root.style.setProperty(
      "--font-mono",
      `${geistMono.style.fontFamily}, ui-monospace, monospace`,
    );
    root.style.setProperty(
      "--font-heading",
      `${inter.style.fontFamily}, ui-sans-serif, system-ui, sans-serif`,
    );
    return () => {
      root.classList.remove(...classes);
    };
  }, []);

  return <>{children}</>;
}
