#!/usr/bin/env python3
"""Write apps/index.html from index.html.

index.html is the only page to edit. The apps-only page is the same page
without the parts marked <!--full--> ... <!--/full--> (Work, Certificates
and the links to them), and with its own title, description and share image.

    python3 build.py          write apps/index.html
    python3 build.py --check  fail if apps/index.html is out of date (used by CI)
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT / "index.html"
TARGET = ROOT / "apps" / "index.html"

# (text in index.html, text in apps/index.html). Each must appear exactly once.
APPS_HEAD = [
    ("<title>Teoh Jia Liang</title>", "<title>Jia Liang's Apps</title>"),
    ('<meta property="og:title" content="Teoh Jia Liang">',
     '<meta property="og:title" content="Jia Liang\'s Apps">'),
    ('<meta property="og:description" content="Power Platform and Nintex workflows by day, my own apps after hours.">',
     '<meta property="og:description" content="Stride, Kira 记啦, LINEA, 亮麻乐 and a desktop companion. Built by me.">'),
    ('<meta property="og:url" content="https://jl5489.github.io/">',
     '<meta property="og:url" content="https://jl5489.github.io/apps/">'),
    ('<link rel="canonical" href="https://jl5489.github.io/">',
     '<link rel="canonical" href="https://jl5489.github.io/apps/">'),
    ('<meta property="og:image" content="https://jl5489.github.io/assets/og-home.jpg">',
     '<meta property="og:image" content="https://jl5489.github.io/assets/og-apps.jpg">'),
    ('<meta property="og:image:alt" content="Teoh Jia Liang: Power Platform and Nintex workflows by day, my own apps after hours.">',
     '<meta property="og:image:alt" content="Stride and Kira app icons: designed, built and shipped by Teoh Jia Liang.">'),
]

NOTICE = "<!-- Generated from /index.html by build.py. Edit index.html, then run: python3 build.py -->\n"


def build(page: str) -> str:
    for old, new in APPS_HEAD:
        count = page.count(old)
        if count != 1:
            sys.exit(f"build.py: expected 1 of {old!r} in index.html, found {count}")
        page = page.replace(old, new)
    # Drop the full-site-only parts, and any line they leave empty.
    page = re.sub(r"[ \t]*<!--full-->.*?<!--/full-->[ \t]*\n?", "", page, flags=re.S)
    if "<!--full-->" in page or "<!--/full-->" in page:
        sys.exit("build.py: unmatched <!--full--> marker in index.html")
    return page.replace("<!doctype html>\n", "<!doctype html>\n" + NOTICE, 1)


def main() -> None:
    page = build(SOURCE.read_text(encoding="utf-8"))
    if "--check" in sys.argv:
        if not TARGET.exists() or TARGET.read_text(encoding="utf-8") != page:
            sys.exit("apps/index.html is out of date: run python3 build.py and commit the result")
        print("apps/index.html is up to date")
        return
    TARGET.write_text(page, encoding="utf-8")
    print(f"wrote {TARGET.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
