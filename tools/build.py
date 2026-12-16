"""Fills the four pages with their default text, for search engines and link previews.

Run it after any change to js/prices.js, js/copy.js or js/app.js:
    python tools/build.py          rebuild the pages, link images and sitemap
    python tools/build.py serve    open the site at http://127.0.0.1:8743

It opens each page in Chrome with an empty profile, lets the scripts fill it in, and saves the result
back into the same HTML file. Needs Python 3.9 or later and Chrome.
"""
import datetime, html, http.server, json, os, pathlib, re, shutil, subprocess, sys, tempfile, threading

SITE = "https://nexova-result-calculator.vercel.app"   # when the site gets its own domain, change it here and in robots.txt
ROOT = pathlib.Path(__file__).resolve().parent.parent
SIZES = (1500, 3000, 6000)
ORG = {"@type": "Organization", "name": "Lean X Digital", "legalName": "Leanx Digital Sdn. Bhd.", "url": "https://www.leanxdigital.io/"}


class Handler(http.server.SimpleHTTPRequestHandler):
    """Serves the project the way Vercel does: /rm6000 gives rm6000.html."""
    def __init__(self, *a, **k): super().__init__(*a, directory=str(ROOT), **k)
    def translate_path(self, path):
        p = path.split("?")[0].split("#")[0]
        return super().translate_path(p + ".html" if re.fullmatch(r"/rm\d+", p) else path)
    def end_headers(self):
        for h in json.loads((ROOT / "vercel.json").read_text("utf8"))["headers"][0]["headers"]:
            if h["key"] != "Strict-Transport-Security": self.send_header(h["key"], h["value"])
        self.send_header("Cache-Control", "no-store"); super().end_headers()
    def log_message(self, *a): pass


def browser():
    for name in ("google-chrome", "chrome", "chromium"):
        if shutil.which(name): return shutil.which(name)
    for p in (r"%LOCALAPPDATA%\Google\Chrome\Application\chrome.exe", r"%PROGRAMFILES%\Google\Chrome\Application\chrome.exe",
              "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"):
        if pathlib.Path(os.path.expandvars(p)).exists(): return os.path.expandvars(p)
    sys.exit("Chrome is needed to build the pages.")


def run(*args):
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile:
        return subprocess.run([browser(), "--headless=new", "--disable-gpu", "--no-first-run", f"--user-data-dir={profile}",
                               "--virtual-time-budget=6000", *args], capture_output=True, timeout=90).stdout.decode("utf8")


def text(body, id):
    return html.unescape(re.sub(r"<[^>]+>", "", re.search(rf'id="{id}"[^>]*>(.*?)</(?:p|h1|b)>', body, re.S)[1])).strip()


def head(size, body):
    path = f"/rm{size}" if size else "/"
    image = f"{SITE}/og/{size or 'home'}.png"
    claim, who, orders = text(body, "h1").rstrip("."), text(body, "who"), text(body, "w-orders")
    goal = re.search(r"dapat (.*)", claim)[1]
    if size:
        title = f"Pakej Meta Ads RM{size:,}, dapat {goal} | Nexova"
        about = f"{who}, {orders} order. Kami bayar dan urus ads. Kalau sales belum sampai jumlah ni, kami tambah bajet sendiri. Kira untuk kedai anda."
    else:
        title = f"Pakej Meta Ads dari RM{SIZES[0]:,}, dapat {goal} | Nexova"
        about = "Pilih pakej RM1,500, RM3,000 atau RM6,000. Kami bayar dan urus ads, dan tambah bajet sendiri kalau sales belum sampai jumlah yang dijanjikan."
    offers = [{"@type": "Offer", "name": f"Pakej Autopilot RM{s:,}", "price": s, "priceCurrency": "MYR", "url": f"{SITE}/rm{s}"} for s in ([size] if size else SIZES)]
    data = {"@context": "https://schema.org", "@type": "Service", "name": f"Pakej Autopilot RM{size:,}" if size else "Nexova Autopilot",
            "serviceType": "Pengurusan Meta Ads", "description": about, "url": SITE + path, "areaServed": {"@type": "Country", "name": "Malaysia"},
            "provider": ORG, "offers": offers}
    e = html.escape
    return f"""<!DOCTYPE html>
<html lang="ms"{f' data-package="{size}"' if size else ''}>
<head>
<meta charset="utf-8">
<title>{e(title)}</title>
<meta name="description" content="{e(about)}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#F9FAFA">
<link rel="canonical" href="{SITE}{path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Lean X Digital">
<meta property="og:url" content="{SITE}{path}">
<meta property="og:title" content="{e(claim)}">
<meta property="og:description" content="{e(about)}">
<meta property="og:image" content="{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="ms_MY">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@400;500;600&display=swap">
<link rel="stylesheet" href="css/style.css">
<script type="application/ld+json">{json.dumps(data, ensure_ascii=False)}</script>
<script defer src="js/prices.js"></script>
<script defer src="js/calc.js"></script>
<script defer src="js/copy.js"></script>
<script defer src="js/app.js"></script>
</head>
"""


def picture(size, body):
    """The image WhatsApp and Facebook show when someone shares the link."""
    logo, h1 = re.search(r"<svg.*?</svg>", body, re.S)[0], re.search(r'<h1 id="h1">(.*?)</h1>', body, re.S)[1]
    page = f"""<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Host+Grotesk:wght@400;500&display=block">
<style>*{{margin:0;box-sizing:border-box}}body{{width:1200px;height:630px;padding:64px 72px;display:flex;flex-direction:column;font-family:'Host Grotesk',sans-serif;color:#000;background:linear-gradient(#F9FAFA,#D9E3FB)}}
svg{{width:250px;color:#000}}.who{{margin-top:auto;font-size:32px;color:#4A4F5C}}h1{{font-size:78px;font-weight:500;line-height:1.05;letter-spacing:-.04em;margin:12px 0 28px}}h1 span{{display:block}}h1 b{{font-weight:500;color:#2F45C5;white-space:nowrap}}.end{{font-size:30px;color:#4A4F5C}}</style>
{logo}<p class="who">{html.escape(text(body, "who"))}</p><h1>{h1}</h1><p class="end">Kalau sales belum sampai, kami tambah bajet ads sendiri.</p>"""
    out = ROOT / "og" / f"{size or 'home'}.png"; out.parent.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as d:
        f = pathlib.Path(d) / "og.html"; f.write_text(page, "utf8")
        run(f"--screenshot={out}", "--window-size=1200,630", "--hide-scrollbars", "--force-device-scale-factor=1", f.as_uri())


def build():
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    done = {}
    for size in (0, *SIZES):
        dom = run("--dump-dom", "--window-size=1280,900", f"http://127.0.0.1:{server.server_port}/{f'rm{size}' if size else ''}")
        if "<body" not in dom: sys.exit(f"Page {size or 'home'} did not load. Nothing was changed.")
        body = dom[dom.index("<body"):dom.rindex("</body>")]
        body = re.sub(r' style="[^"]*"', "", body)   # the security policy blocks these, and the scripts set them again
        body = re.sub(r'(<div class="bar" id="bar")(?: hidden="")?', r"\1 hidden", body).replace(' hidden=""', " hidden").replace(' open=""', " open")
        if not text(body, "w-orders").isdigit(): sys.exit(f"Page {size or 'home'} did not render. Nothing was changed.")
        done[size] = head(size, body) + body.rstrip() + "\n</body>\n</html>\n"
    server.shutdown()
    for size, page in done.items():
        (ROOT / (f"rm{size}.html" if size else "index.html")).write_bytes(page.encode("utf8"))
        picture(size, page)
    today = datetime.date.today().isoformat()
    urls = "".join(f"  <url><loc>{SITE}/{f'rm{s}' if s else ''}</loc><lastmod>{today}</lastmod></url>\n" for s in done)
    (ROOT / "sitemap.xml").write_bytes(f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}</urlset>\n'.encode("utf8"))
    print("Built", ", ".join(f"rm{s}" if s else "home" for s in done))


if __name__ == "__main__":
    if sys.argv[1:] == ["serve"]:
        print("http://127.0.0.1:8743"); http.server.ThreadingHTTPServer(("127.0.0.1", 8743), Handler).serve_forever()
    build()
