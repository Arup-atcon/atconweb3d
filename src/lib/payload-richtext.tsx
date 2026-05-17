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

function renderChildren(
  children: LexicalNode[] | undefined,
  ctx: { h2Ids: string[]; h2Index: { v: number } },
): ReactNode {
  if (!children) return null;
  return children.map((child, i) => renderNode(child, i, ctx));
}

function renderNode(
  node: LexicalNode,
  key: string | number,
  ctx: { h2Ids: string[]; h2Index: { v: number } },
): ReactNode {
  if (!node || typeof node !== "object") return null;
  const t = node.type;

  if (t === "text") return renderText(node as TextNode, key);
  if (t === "linebreak") return <br key={key} />;
  if (t === "horizontalrule") return <hr key={key} />;

  if (t === "paragraph") {
    return <p key={key}>{renderChildren(node.children, ctx)}</p>;
  }

  if (t === "heading") {
    const tag = (node.tag as string) || "h2";
    const kids = renderChildren(node.children, ctx);
    const id = tag === "h2" ? ctx.h2Ids[ctx.h2Index.v++] : undefined;

    switch (tag) {
      case "h1": return <h1 key={key} id={id}>{kids}</h1>;
      case "h3": return <h3 key={key} id={id}>{kids}</h3>;
      case "h4": return <h4 key={key} id={id}>{kids}</h4>;
      case "h5": return <h5 key={key} id={id}>{kids}</h5>;
      case "h6": return <h6 key={key} id={id}>{kids}</h6>;
      default:   return <h2 key={key} id={id}>{kids}</h2>;
    }
  }

  if (t === "quote") {
    return <blockquote key={key}>{renderChildren(node.children, ctx)}</blockquote>;
  }

  if (t === "list") {
    const listType = node.listType as string | undefined;
    if (listType === "number") {
      return <ol key={key}>{renderChildren(node.children, ctx)}</ol>;
    }
    return <ul key={key}>{renderChildren(node.children, ctx)}</ul>;
  }

  if (t === "listitem") {
    return <li key={key}>{renderChildren(node.children, ctx)}</li>;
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
          {renderChildren(node.children, ctx)}
        </a>
      );
    }
    return (
      <Link key={key} href={url}>
        {renderChildren(node.children, ctx)}
      </Link>
    );
  }

  if (t === "upload") {
    const value = node.value as unknown;
    if (isMedia(value) && value.url) {
      const width = value.width ?? 1200;
      const height = value.height ?? 800;
      return (
        <figure key={key} className="prose-figure">
          <Image
            src={value.url}
            alt={value.alt || ""}
            width={width}
            height={height}
            sizes="(min-width: 900px) 760px, 100vw"
          />
          {value.alt ? <figcaption>{value.alt}</figcaption> : null}
        </figure>
      );
    }
    return null;
  }

  return renderChildren(node.children, ctx);
}

export function RichText({ body }: { body: Insight["body"] }) {
  if (!body || !body.root || !Array.isArray(body.root.children)) return null;
  const ctx = {
    h2Ids: buildToc(body).map((t) => t.id),
    h2Index: { v: 0 },
  };
  return (
    <>{body.root.children.map((node, i) => renderNode(node as LexicalNode, i, ctx))}</>
  );
}
