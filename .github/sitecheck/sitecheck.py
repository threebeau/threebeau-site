#!/usr/bin/env python3
"""Three Beau site check. Runs on GitHub Actions (weekly, and when sites.txt changes).

sites.txt, one site per line:  <url> <mode>
  mode "live"    = a launched site: must be indexable by Google.
  mode "preview" = a preview: noindex is expected, everything else is checked.
Lines starting with # are ignored.

Problems print as ::error:: (the run fails, GitHub emails the owner) and ::warning:: lines.
"""
import re, sys, time, json, urllib.request, urllib.error, urllib.parse
from html.parser import HTMLParser

UA = "Mozilla/5.0 (compatible; ThreeBeauSiteCheck/1.0)"
GOOGLEBOT = "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"
errors, warnings = [], []

def err(site, msg): errors.append(f"{site}: {msg}")
def warn(site, msg): warnings.append(f"{site}: {msg}")

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None

def get(url, follow=True, ua=UA, timeout=25):
    req = urllib.request.Request(url, headers={"User-Agent": ua})
    opener = urllib.request.build_opener() if follow else urllib.request.build_opener(NoRedirect)
    t = time.time()
    try:
        r = opener.open(req, timeout=timeout)
        body = r.read()
        return r.status, dict((k.lower(), v) for k, v in r.headers.items()), body, r.geturl(), time.time() - t
    except urllib.error.HTTPError as e:
        return e.code, dict((k.lower(), v) for k, v in e.headers.items()), e.read() if hasattr(e, "read") else b"", url, time.time() - t
    except Exception as e:
        return 0, {}, str(e).encode(), url, time.time() - t

class Page(HTMLParser):
    def __init__(self):
        super().__init__(); self.title = ""; self._t = False; self.metas = {}; self.canon = None; self.links = []; self.h1 = 0
    def handle_starttag(self, tag, a):
        a = dict(a)
        if tag == "title": self._t = True
        elif tag == "meta" and a.get("name"): self.metas[a["name"].lower()] = a.get("content") or ""
        elif tag == "link" and (a.get("rel") or "").lower() == "canonical": self.canon = a.get("href")
        elif tag == "a" and a.get("href"): self.links.append(a["href"])
        elif tag == "h1": self.h1 += 1
    def handle_endtag(self, tag):
        if tag == "title": self._t = False
    def handle_data(self, d):
        if self._t: self.title += d

def check(base, mode):
    base = base.rstrip("/")
    host = urllib.parse.urlparse(base).netloc
    live = mode == "live"
    st, h, body, final, dt = get(base + "/")
    if st != 200: err(base, f"homepage returned {st or 'no answer'}"); return
    if dt > 4: warn(base, f"homepage took {dt:.1f}s to load")
    xr = h.get("x-robots-tag", "")
    if live and "noindex" in xr.lower(): err(base, f"site-wide 'X-Robots-Tag: {xr}' header is telling Google not to index the site")
    if not live and "noindex" not in xr.lower(): warn(base, "preview is missing its noindex header, so Google could index it")
    # http -> https
    if live:
        s2, h2, _, _, _ = get("http://" + host + "/", follow=False)
        if s2 not in (301, 308) or not (h2.get("location", "").startswith("https://")):
            warn(base, f"http:// version answers {s2} instead of a permanent redirect to https://")
    # robots.txt
    s, _, rb, _, _ = get(base + "/robots.txt")
    rtxt = rb.decode("utf-8", "ignore") if s == 200 else ""
    if live and re.search(r"(?im)^\s*disallow:\s*/\s*$", rtxt): err(base, "robots.txt blocks the whole site (Disallow: /)")
    if live and s == 200 and "sitemap" not in rtxt.lower(): warn(base, "robots.txt doesn't point to the sitemap")
    # sitemap
    urls = []
    for sm in ("/sitemap.xml", "/sitemap_index.xml"):
        s, _, sb, _, _ = get(base + sm)
        if s == 200 and b"<loc>" in sb:
            urls = re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", sb.decode("utf-8", "ignore")); break
    if not urls:
        (err if live else warn)(base, "no sitemap.xml found"); urls = [base + "/"]
    # pages
    titles, seen_links = {}, set()
    for u in urls[:150]:
        path = urllib.parse.urlparse(u).path or "/"
        url = base + path
        s, ph, pb, pf, pdt = get(url)
        if s != 200: err(base, f"{path} (in the sitemap) returned {s or 'no answer'}"); continue
        p = Page()
        try: p.feed(pb.decode("utf-8", "ignore"))
        except Exception: pass
        robots = (p.metas.get("robots", "") + " " + p.metas.get("googlebot", "")).lower()
        if live and "noindex" in robots: err(base, f"{path} has a noindex tag, so Google will drop it")
        if live and "noindex" in ph.get("x-robots-tag", "").lower(): err(base, f"{path} sends a noindex header")
        t = re.sub(r"\s+", " ", p.title).strip()
        if not t: err(base, f"{path} has no page title")
        else: titles.setdefault(t, []).append(path)
        if not p.metas.get("description"): warn(base, f"{path} has no meta description")
        if p.h1 == 0: warn(base, f"{path} has no H1 heading")
        if live and p.canon:
            ch = urllib.parse.urlparse(urllib.parse.urljoin(url, p.canon)).netloc
            if ch and ch != host: err(base, f"{path} canonical points to another domain ({ch})")
        for l in p.links:
            full = urllib.parse.urljoin(url, l.split("#")[0])
            pu = urllib.parse.urlparse(full)
            if pu.scheme in ("http", "https") and pu.netloc == host and pu.path not in seen_links:
                seen_links.add(pu.path)
    for t, ps in titles.items():
        if len(ps) > 1: warn(base, f"{len(ps)} pages share the title \"{t[:60]}\": {', '.join(ps[:4])}")
    # internal links
    checked = {urllib.parse.urlparse(u).path or "/" for u in urls}
    for path in sorted(seen_links - checked)[:200]:
        if re.search(r"\.(pdf|jpg|jpeg|png|webp|svg|gif|mp4|zip|ics)$", path, re.I) or path.startswith("/cdn-cgi/"): continue
        s, _, _, _, _ = get(base + path)
        if s >= 400 or s == 0: err(base, f"broken internal link to {path} ({s or 'no answer'})")
    print(f"{base} ({mode}): {len(urls)} sitemap pages, {len(seen_links)} internal links checked")

def main():
    f = sys.argv[1] if len(sys.argv) > 1 else "sites.txt"
    for line in open(f):
        line = line.split("#")[0].strip()
        if not line: continue
        parts = line.split()
        check(parts[0], parts[1] if len(parts) > 1 else "live")
    for e in errors: print(f"::error::{e}")
    for w in warnings: print(f"::warning::{w}")
    summary = ["## Site check", f"**{len(errors)} problem(s), {len(warnings)} warning(s)**", ""]
    summary += [f"- ❌ {e}" for e in errors] + [f"- ⚠️ {w}" for w in warnings]
    if not errors and not warnings: summary.append("Everything looks good.")
    try:
        import os
        with open(os.environ.get("GITHUB_STEP_SUMMARY", "/dev/null"), "a") as s: s.write("\n".join(summary) + "\n")
    except Exception: pass
    sys.exit(1 if errors else 0)

if __name__ == "__main__":
    main()
