import type { JsonLdGraph } from "@/lib/seo";

/**
 * Emits schema.org JSON-LD.
 *
 * Two deliberate details:
 *
 * - `</script>` inside a JSON string value would close this tag early, so the
 *   `<` is escaped. Every value here comes from the CMS, which means an editor
 *   could paste HTML into a description; without the escape that becomes an
 *   XSS vector rather than just broken markup.
 * - Multiple graphs are emitted as separate tags rather than one array so a
 *   single malformed node can't invalidate the rest for a crawler.
 */
export function JsonLd({ data }: { data: JsonLdGraph | JsonLdGraph[] }) {
  const graphs = Array.isArray(data) ? data : [data];
  return (
    <>
      {graphs.map((graph, i) => (
        <script
          key={i}
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(graph).replace(/</g, "\\u003c"),
          }}
        />
      ))}
    </>
  );
}
