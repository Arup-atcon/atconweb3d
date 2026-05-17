import { renderStaticPage, staticHtmlResponse } from "@/lib/static-page-html";

export const dynamic = "force-static";

export async function GET() {
  const html = await renderStaticPage("privacy-policy.html", "privacy-policy");
  return staticHtmlResponse(html);
}
