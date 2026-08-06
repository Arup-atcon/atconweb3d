import type { Block } from "payload";

import { CaseStudiesBlock } from "./CaseStudiesBlock";
import { CtaSectionBlock } from "./CtaSection";
import { FaqBlock } from "./Faq";
import { HeroBlock } from "./Hero";
import { ImageTextBlock } from "./ImageText";
import { LogoStripBlock } from "./LogoStrip";
import { RichTextBlock } from "./RichText";
import { StatsRowBlock } from "./StatsRow";
import { TestimonialsBlock } from "./TestimonialsBlock";

/**
 * Sections an admin can stack when composing a Custom Page.
 * Order = order in the “Add section” picker (most common first).
 */
export const pageBlocks: Block[] = [
  HeroBlock,
  ImageTextBlock,
  RichTextBlock,
  CtaSectionBlock,
  StatsRowBlock,
  LogoStripBlock,
  TestimonialsBlock,
  CaseStudiesBlock,
  FaqBlock,
];

export {
  CaseStudiesBlock,
  CtaSectionBlock,
  FaqBlock,
  HeroBlock,
  ImageTextBlock,
  LogoStripBlock,
  RichTextBlock,
  StatsRowBlock,
  TestimonialsBlock,
};
