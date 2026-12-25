"""After Jekyll builds, run python3 _checks/reading_guides.py [site directory]."""

from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
import sys


class Article(HTMLParser):
    def __init__(self):
        super().__init__()
        self.classes = Counter()
        self.headings = 0
        self.content_depth = 0
        self.has_script = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()
        self.classes.update(classes)
        if tag == "script" and attrs.get("src", "").endswith("/assets/js/post.js"):
            self.has_script = True
        if tag == "div" and (self.content_depth or "post-content" in classes):
            self.content_depth += 1
        if tag == "h2" and self.content_depth == 1:
            self.headings += 1

    def handle_endtag(self, tag):
        if tag == "div" and self.content_depth:
            self.content_depth -= 1

    def issues(self):
        for name in ("guide-top", "guide-level", "guide-learn", "guide-need", "guide-terms"):
            if self.classes[name] != 1:
                yield f"expected one {name}, found {self.classes[name]}"
        if not self.headings:
            yield "no section headings for the table of contents"
        if not self.has_script:
            yield "missing post.js"


def main(site):
    counts = Counter()
    failures = []
    for path in site.rglob("*.html"):
        html = path.read_text(encoding="utf-8")
        if "post-full" not in html:
            continue
        article = Article()
        article.feed(html)
        article.close()
        if article.classes["post-full"]:
            relative = path.relative_to(site)
            counts[relative.parts[0]] += 1
            for message in article.issues():
                failures.append(f"{relative} — {message}")
    print("Articles checked", dict(counts))
    if not counts["es"] or not counts["en"]:
        failures.append("Expected a Jekyll build with articles in both languages")
    if failures:
        raise SystemExit("\n".join(failures))


if __name__ == "__main__":
    main(Path(sys.argv[1] if len(sys.argv) > 1 else "_site"))
