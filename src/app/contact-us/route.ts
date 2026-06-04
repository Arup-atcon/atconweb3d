import { renderStaticPage, staticHtmlResponse } from "@/lib/static-page-html";

export const dynamic = "force-dynamic";

export async function GET() {
  const html = await renderStaticPage("contact-us.html", "contact");
  return staticHtmlResponse(html);
}
