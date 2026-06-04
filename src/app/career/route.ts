import { renderStaticPage, staticHtmlResponse } from "@/lib/static-page-html";

export const dynamic = "force-dynamic";

export async function GET() {
  const html = await renderStaticPage("career.html", "career");
  return staticHtmlResponse(html);
}
