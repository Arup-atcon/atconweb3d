import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Insight, Media } from "@/payload-types";
import { buildToc } from "./insights-toc";

type LexicalNode = {
  type?: string;
  version?: number;
  children?: LexicalNode[];
  [k: string]: unknown;
};

type TextNode = LexicalNode & {
  type: "text";
  text: string;
  format?: number;
};

const FORMAT_BOLD = 1;
const FORMAT_ITALIC = 1 << 1;
const FORMAT_STRIKETHROUGH = 1 << 2;
const FORMAT_UNDERLINE = 1 << 3;
const FORMAT_CODE = 1 << 4;
const FORMAT_SUBSCRIPT = 1 << 5;
const FORMAT_SUPERSCRIPT = 1 << 6;

function isMedia(value: unknown): value is Media {
  return Boolean(
    value &&
      typeof value === "object" &&
      "url" in (value as Record<string, unknown>) &&
      typeof (value as Media).url === "string",
  );
}

function renderText(node: TextNode, key: string | number): ReactNode {
  const format = node.format ?? 0;
  let out: ReactNode = node.text;

  if (format & FORMAT_CODE) out = <code>{out}</code>;
  if (format & FORMAT_BOLD) out = <strong>{out}</strong>;
  if (format & FORMAT_ITALIC) out = <em>{out}</em>;
  if (format & FORMAT_UNDERLINE) out = <u>{out}</u>;
  if (format & FORMAT_STRIKETHROUGH) out = <s>{out}</s>;
  if (format & FORMAT_SUBSCRIPT) out = <sub>{out}</sub>;
  if (format & FORMAT_SUPERSCRIPT) out = <sup>{out}</sup>;

  return <span key={key}>{out}</span>;
}

function renderChildren(children: LexicalNode[] | undefined): ReactNode {
  if (!children) return null;
  return children.map((child, i) => renderInline(child, i));
}

// Renders a Lexical node nested *inside* a block's richText field (paragraph
// text, list item text). Heading/list nesting at the top level is handled by
// blocks themselves; this only deals with inline content + simple blocks
// inside a single paragraph's tree.
function renderInline(node: LexicalNode, key: string | number): ReactNode {
  if (!node || typeof node !== "object") return null;
  const t = node.type;

  if (t === "text") return renderText(node as TextNode, key);
  if (t === "linebreak") return <br key={key} />;

  if (t === "paragraph") {
    return <span key={key}>{renderChildren(node.children)}</span>;
  }

  if (t === "link" || t === "autolink") {
    const fields = (node.fields as { url?: string; newTab?: boolean } | undefined) ?? {};
    const url = fields.url || (node.url as string) || "#";
    const newTab = fields.newTab;
    const external = /^https?:\/\//.test(url);
    if (external) {
      return (
        <a
          key={key}
          href={url}
          target={newTab ? "_blank" : undefined}
          rel={newTab ? "noopener noreferrer" : undefined}
        >
          {renderChildren(node.children)}
        </a>
      );
    }
    return (
      <Link key={key} href={url}>
        {renderChildren(node.children)}
      </Link>
    );
  }

  return renderChildren(node.children);
}

// Top-level Lexical (a richText field on a block). Walks the root and flattens
// paragraph wrappers — each block already supplies its own outer element.
function renderRichTextInline(body: unknown): ReactNode {
  const root = (body as { root?: { children?: unknown[] } })?.root;
  if (!root || !Array.isArray(root.children)) return null;
  const flat: LexicalNode[] = [];
  for (const child of root.children) {
    const c = child as LexicalNode;
    if (c?.type === "paragraph" && Array.isArray(c.children)) {
      flat.push(...c.children);
    } else if (c) {
      flat.push(c);
    }
  }
  return flat.map((n, i) => renderInline(n, i));
}

// ── Block types (mirror the schema in src/collections/Insights.ts) ────────
type BlockBase = { id?: string; blockType: string };
type HeadingB = BlockBase & { blockType: "heading"; level: "h2" | "h3"; text: string };
type ParagraphB = BlockBase & { blockType: "paragraph"; text: unknown };
type QuoteB = BlockBase & { blockType: "quote"; text: string; attribution?: string };
type ListB = BlockBase & {
  blockType: "list";
  style: "bullet" | "number";
  items?: { text: unknown }[];
};
type ImageB = BlockBase & {
  blockType: "image";
  image: number | Media;
  caption?: string;
};
type AnyBlock = HeadingB | ParagraphB | QuoteB | ListB | ImageB | BlockBase;

function renderBlock(
  block: AnyBlock,
  key: string | number,
  ctx: { h2Ids: string[]; h2Index: { v: number } },
): ReactNode {
  switch (block.blockType) {
    case "heading": {
      const b = block as HeadingB;
      const id = b.level === "h2" ? ctx.h2Ids[ctx.h2Index.v++] : undefined;
      return b.level === "h3" ? (
        <h3 key={key} id={id}>{b.text}</h3>
      ) : (
        <h2 key={key} id={id}>{b.text}</h2>
      );
    }
    case "paragraph": {
      const b = block as ParagraphB;
      return <p key={key}>{renderRichTextInline(b.text)}</p>;
    }
    case "quote": {
      const b = block as QuoteB;
      return (
        <blockquote key={key}>
          <p>{b.text}</p>
          {b.attribution ? <cite>{b.attribution}</cite> : null}
        </blockquote>
      );
    }
    case "list": {
      const b = block as ListB;
      const items = b.items ?? [];
      const children = items.map((it, i) => (
        <li key={i}>{renderRichTextInline(it.text)}</li>
      ));
      return b.style === "number" ? (
        <ol key={key}>{children}</ol>
      ) : (
        <ul key={key}>{children}</ul>
      );
    }
    case "image": {
      const b = block as ImageB;
      if (!isMedia(b.image) || !b.image.url) return null;
      const width = b.image.width ?? 1200;
      const height = b.image.height ?? 800;
      return (
        <figure key={key} className="prose-figure">
          <Image
            src={b.image.url}
            alt={b.image.alt || ""}
            width={width}
            height={height}
            sizes="(min-width: 900px) 760px, 100vw"
          />
          {b.caption ? <figcaption>{b.caption}</figcaption> : null}
        </figure>
      );
    }
    default:
      return null;
  }
}

export function RichText({ body }: { body: Insight["body"] }) {
  if (!Array.isArray(body)) return null;
  const ctx = {
    h2Ids: buildToc(body).map((t) => t.id),
    h2Index: { v: 0 },
  };
  return (
    <>{body.map((block, i) => renderBlock(block as AnyBlock, i, ctx))}</>
  );
}
