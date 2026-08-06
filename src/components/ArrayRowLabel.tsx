"use client";
import { useRowLabel } from "@payloadcms/ui";

/**
 * Shared row label for every array field: shows the row's own content
 * (title / label / name / …) instead of Payload's anonymous "Item 01",
 * so editors can find a row without expanding it.
 */
const CANDIDATE_KEYS = [
  "title",
  "label",
  "heading",
  "name",
  "number",
  "email",
  "question",
  "value",
  "text",
  "captionLine1",
] as const;

export function ArrayRowLabel() {
  const { data, rowNumber } = useRowLabel<Record<string, unknown>>();
  const text = CANDIDATE_KEYS.map((k) => data?.[k]).find(
    (v): v is string => typeof v === "string" && v.trim().length > 0,
  );
  const n = String((rowNumber ?? 0) + 1).padStart(2, "0");
  return <span>{text ? `${n} · ${text}` : `Item ${n}`}</span>;
}
