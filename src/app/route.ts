import { renderStaticPage, staticHtmlResponse } from "@/lib/static-page-html";

export const dynamic = "force-static";

export async function GET() {
  const html = await renderStaticPage("index.html", "home");
  return staticHtmlResponse(html);
}
