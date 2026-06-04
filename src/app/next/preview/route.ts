/**
 * GET /next/preview
 * Entry point for Payload Live Preview. The admin iframe loads this with
 * `?collection=&path=` (see each collection's `admin.livePreview.url`). We
 * authorise via the logged-in admin session — the `payload-token` cookie is
 * sent same-origin from the iframe, so no shared preview secret is needed —
 * then turn on Next.js draft mode and redirect to the real page, which now
 * renders the latest draft.
 */
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";
import config from "@payload-config";
import { parsePreviewParams } from "@/lib/preview";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  // Validates the collection and guards `path` against open redirects.
  const parsed = parsePreviewParams(searchParams);
  if (!parsed) return new Response("Bad preview request", { status: 400 });

  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: req.headers });
  if (!user) return new Response("Unauthorized", { status: 401 });

  (await draftMode()).enable();

  // redirect() throws NEXT_REDIRECT — must stay outside any try/catch.
  redirect(parsed.path);
}
