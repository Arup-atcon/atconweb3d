\
import asyncio, os, json
from urllib.parse import urlparse
from playwright.async_api import async_playwright

BASE_URL = "https://shining-skills-826753.framer.app"
SAVE_DIR = "framer_raw"
DOMAIN = "shining-skills-826753.framer.app"

CAPTURE_DOMAINS = {
    "shining-skills-826753.framer.app",
    "framerusercontent.com",
    "fonts.gstatic.com",
    "fonts.googleapis.com",
}

CAPTURE_EXTENSIONS = {
    ".js", ".mjs", ".css", ".json", ".wasm",
    ".webp", ".png", ".jpg", ".jpeg", ".svg", ".gif", ".avif",
    ".mp4", ".webm", ".woff", ".woff2", ".ttf", ".otf", ".glb", ".gltf",
}


def url_to_path(url, base_dir):
    p = urlparse(url)
    path = p.path.rstrip("/") or "/index.html"
    if not os.path.splitext(path)[1]:
        path += "/index.html"
    return os.path.join(base_dir, p.netloc, path.lstrip("/"))


def should_capture(url):
    p = urlparse(url)
    return p.netloc in CAPTURE_DOMAINS and \
        os.path.splitext(p.path)[1].lower() in CAPTURE_EXTENSIONS


def save_bytes(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(data)


async def capture_page(page, url, saved, failed, visited_pages):
    if url in visited_pages:
        return []
    visited_pages.add(url)
    print(f"\nCapturing: {url}")
    try:
        await page.goto(url, wait_until="networkidle", timeout=60000)
    except Exception as e:
        print(f"  Warning: {e}")

    slug = urlparse(url).path.strip("/").replace("/", "_") or "index"
    html_path = os.path.join(SAVE_DIR, "pages_html", f"{slug}.html")
    os.makedirs(os.path.dirname(html_path), exist_ok=True)
    with open(html_path, "w", encoding="utf-8") as f:
        f.write(await page.content())

    styles = await page.evaluate("""
        () => {
            const results = [];
            document.querySelectorAll('*').forEach(el => {
                const cs = window.getComputedStyle(el);
                const rect = el.getBoundingClientRect();
                if (rect.width > 0 || rect.height > 0) {
                    results.push({
                        tag: el.tagName.toLowerCase(),
                        id: el.id,
                        classes: [...el.classList],
                        text: el.innerText?.slice(0,200),
                        rect: {x:rect.x,y:rect.y,w:rect.width,h:rect.height},
                        styles: {
                            font: cs.font,
                            fontSize: cs.fontSize,
                            fontWeight: cs.fontWeight,
                            fontFamily: cs.fontFamily,
                            color: cs.color,
                            background: cs.background,
                            backgroundColor: cs.backgroundColor,
                            backgroundImage: cs.backgroundImage,
                            padding: cs.padding,
                            margin: cs.margin,
                            display: cs.display,
                            flexDirection: cs.flexDirection,
                            alignItems: cs.alignItems,
                            justifyContent: cs.justifyContent,
                            gap: cs.gap,
                            gridTemplateColumns: cs.gridTemplateColumns,
                            borderRadius: cs.borderRadius,
                            border: cs.border,
                            boxShadow: cs.boxShadow,
                            opacity: cs.opacity,
                            transform: cs.transform,
                            transition: cs.transition,
                            animation: cs.animation,
                            zIndex: cs.zIndex,
                            position: cs.position,
                            width: cs.width,
                            height: cs.height,
                            maxWidth: cs.maxWidth,
                            letterSpacing: cs.letterSpacing,
                            lineHeight: cs.lineHeight,
                            textAlign: cs.textAlign,
                        }
                    });
                }
            });
            return results;
        }
    """)
    styles_path = os.path.join(SAVE_DIR, "computed_styles", f"{slug}.json")
    os.makedirs(os.path.dirname(styles_path), exist_ok=True)
    with open(styles_path, "w") as f:
        json.dump(styles, f, indent=2)

    tokens = await page.evaluate("""
        () => {
            const styles = {};
            for (const sheet of document.styleSheets) {
                try {
                    for (const rule of sheet.cssRules) {
                        if (rule.style) {
                            for (const prop of rule.style) {
                                if (prop.startsWith('--')) {
                                    styles[prop] = rule.style.getPropertyValue(prop).trim();
                                }
                            }
                        }
                    }
                } catch(e) {}
            }
            return styles;
        }
    """)
    tokens_path = os.path.join(SAVE_DIR, "design_tokens", f"{slug}.json")
    os.makedirs(os.path.dirname(tokens_path), exist_ok=True)
    with open(tokens_path, "w") as f:
        json.dump(tokens, f, indent=2)

    os.makedirs(os.path.join(SAVE_DIR, "screenshots"), exist_ok=True)
    await page.screenshot(
        path=os.path.join(SAVE_DIR, "screenshots", f"{slug}.png"),
        full_page=True
    )

    for i in range(1, 10):
        await page.evaluate(f"window.scrollTo(0, document.body.scrollHeight*{i}/10)")
        await asyncio.sleep(1.5)
    await page.evaluate("window.scrollTo(0, 0)")
    await asyncio.sleep(3)

    links = await page.evaluate(f"""
        () => [...new Set(
            [...document.querySelectorAll('a[href]')]
            .map(a => a.href)
            .filter(h => h.startsWith('{BASE_URL}'))
        )]
    """)
    return links


async def main():
    saved, failed = {}, []
    visited_pages = set()
    os.makedirs(SAVE_DIR, exist_ok=True)

    async with async_playwright() as p:
        browser = await p.chromium.launch(
            headless=True,
            args=["--disable-blink-features=AutomationControlled"]
        )
        context = await browser.new_context(
            viewport={"width": 1440, "height": 900},
            user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        )
        page = await context.new_page()

        async def on_response(response):
            url = response.url
            if not should_capture(url) or url in saved:
                return
            try:
                body = await response.body()
                if not body:
                    return
                save_bytes(url_to_path(url, SAVE_DIR), body)
                saved[url] = url_to_path(url, SAVE_DIR)
                ext = os.path.splitext(urlparse(url).path)[1].lower()
                print(f"  [{ext}] {len(body)//1024}KB  {os.path.basename(url_to_path(url,SAVE_DIR))}")
            except Exception as e:
                failed.append({"url": url, "error": str(e)})

        page.on("response", on_response)

        queue = [BASE_URL + "/"]
        while queue:
            url = queue.pop(0)
            links = await capture_page(page, url, saved, failed, visited_pages)
            if links:
                for link in links:
                    if link not in visited_pages and link not in queue:
                        queue.append(link)
            await asyncio.sleep(2)

        await asyncio.sleep(5)
        await browser.close()

    with open(os.path.join(SAVE_DIR, "_manifest.json"), "w") as f:
        json.dump({"pages": list(visited_pages), "assets": saved, "errors": failed}, f, indent=2)
    print(f"\nDone. Pages: {len(visited_pages)} Assets: {len(saved)}")


asyncio.run(main())
