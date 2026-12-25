"""Run python3 _checks/tool_maps.py [site directory] after a Jekyll build."""

from functools import lru_cache
from html.parser import HTMLParser
from pathlib import Path
import sys
from urllib.parse import unquote, urlsplit


class MapPage(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.cards = []
        self.leaves = []
        self.ids = set()
        self.media = []
        self.feed(path.read_text(encoding="utf-8"))
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        classes = attrs.get("class", "").split()
        if "id" in attrs:
            self.ids.add(attrs["id"])
        if tag == "a" and "tool-card" in classes:
            self.cards.append(attrs["href"])
        if tag == "a" and "tm-leaf" in classes:
            self.leaves.append(attrs["href"])
        if tag in ("source", "track", "img"):
            self.media.append(attrs.get("src"))
        if tag == "video":
            self.media.append(attrs.get("poster"))


def check(site):
    errors = []

    def path(url):
        return site / unquote(url).lstrip("/") / "index.html"

    @lru_cache(None)
    def read(url):
        return MapPage(path(url))

    for lang in ("es", "en"):
        hub = f"/{lang}/tools/"
        cards = read(hub).cards
        tools = {hub + name + "/" for name in ("masstin", "caarea", "faramir", "allymacb", "etcdump")}
        if not tools.issubset(cards) or len(cards) != len(set(cards)):
            errors.append(f"{hub} missing or duplicate tool links")
        for card in cards:
            if not card.startswith(hub) or not path(card).is_file():
                errors.append(f"{card} missing tool page")
                continue
            page = read(card)
            print(card, len(page.leaves), "links")
            if not page.leaves or len(set(page.leaves)) != len(page.leaves):
                errors.append(f"{card} empty map or duplicate links")
            if not any((src or "").endswith(".mp4") for src in page.media):
                errors.append(f"{card} missing demo")
            for src in page.media:
                if not src or not (site / unquote(urlsplit(src).path).lstrip("/")).is_file():
                    errors.append(f"{card} missing media {src}")
            for link in page.leaves:
                target = urlsplit(link)
                if not target.path.startswith(f"/{lang}/") or not path(target.path).is_file():
                    errors.append(f"{card} invalid target {link}")
                elif target.fragment and unquote(target.fragment) not in read(target.path).ids:
                    errors.append(f"{card} missing section {link}")
            tool = card.rstrip("/").split("/")[-1]
            for note in (site / lang / "artifacts" / tool).glob("*/index.html"):
                if "/" + note.parent.relative_to(site).as_posix() + "/" not in page.leaves:
                    errors.append(f"{card} missing field note {note}")
    if errors:
        raise SystemExit("\n".join(errors))


if __name__ == "__main__":
    check(Path(sys.argv[1] if len(sys.argv) > 1 else "_site"))
