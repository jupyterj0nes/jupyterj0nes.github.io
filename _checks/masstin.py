"""Run from the blog root after Jekyll builds.

python3 _checks/masstin.py _site [path/to/masstin-checkout [path/to/masstin-binary]]
The optional replay reads the published examples and the local YAML sample set offline.
"""
import csv
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile
from collections import Counter
from zipfile import ZipFile

data = json.loads(Path("_data/masstin.json").read_text())
site = Path(sys.argv[1] if len(sys.argv) > 1 else "_site")
expected = set(data)
archives = {key for key, record in data.items() if "fixture" in record}
assert {p.stem for p in (site / "assets/examples/masstin").glob("*.zip")} == archives
for lang in ["es", "en"]:
    directory = site / lang / "artifacts"
    notes = directory / "masstin"
    assert {p.parent.name for p in notes.glob("*/index.html")} == expected
    hub = (directory / "index.html").read_text()
    tool = (site / lang / "tools/masstin/index.html").read_text()
    other = "es" if lang == "en" else "en"
    for key, record in data.items():
        href = f'/{lang}/artifacts/masstin/{key}/'
        for page in [hub, tool, (site / lang / record["parent"] / "index.html").read_text()]:
            assert f'href="{href}"' in page, ("missing backlink", href)
        html = (notes / key / "index.html").read_text()
        assert f'/{other}/artifacts/masstin/{key}/' in html and f'hreflang="{other}"' in html, href
        for txt in ["guide-top", "guide-learn", "guide-need", 'id="source"', 'id="references"', record["parser"]]:
            assert txt in html, (href, txt)
        for link in re.findall(r'href="(/[^"]*)"', html):
            target = link.split("#")[0].split("?")[0].lstrip("/")
            assert (site / target).is_file() or (site / target / "index.html").is_file(), (href, link)
        if key in archives:
            assert f'href="/assets/examples/masstin/{key}.zip"' in html, href
            assert 'id="results"' in html, href
print(f"{len(data)} notes in each language, {len(archives)} downloadable examples")

if len(sys.argv) > 2:
    repo = Path(sys.argv[2]).resolve()
    src = (repo / "src/parse.rs").read_text()
    groups = {k: re.findall(r'"(\d+)"', v) for k, v in
              re.findall(r'const (\w+)_EVENT_IDS: &\[&str\] = &\[(.*?)\];', src)}
    prefixes = re.findall(r'"(.*?)"', src.split("const FAMILY_PREFIXES:")[1].split("];")[0])
    pairs = re.findall(r'\(FAMILY_PREFIXES\[(\d+)\], (\w+)_EVENT_IDS,', src)
    assert len(pairs) == len(prefixes) > 0
    windows = {(prefixes[int(i)], num) for i, group in pairs for num in groups[group]}
    covered = set()
    for rec in data.values():
        if "channel" in rec:
            channel = rec["channel"].lower()
            prefix, = [v for v in prefixes if channel.startswith(v)]
            with ZipFile(site / "assets/examples/masstin" / (rec["fixture"].split("/")[0] + ".zip")) as z:
                event = json.loads(z.read(rec["fixture"]).splitlines()[-1])["winlog"]
            assert event["channel"] == rec["channel"]
            covered.add((prefix, str(event["event_id"])))
    assert windows == covered, windows ^ covered
    rules = {p.relative_to(repo).as_posix() for p in (repo / "rules").rglob("*.yaml")}
    documented = {r["parser"].split("/", 7)[-1] for r in data.values() if "sample" in r}
    assert rules == documented, rules ^ documented
    print(len(windows), "Windows channel/event pairs and", len(rules), "YAML rules")
if len(sys.argv) > 3:
    binary = Path(sys.argv[3]).resolve()
    total = 0
    for key, record in data.items():
        if "cli" not in record:
            continue
        with tempfile.TemporaryDirectory() as work:
            folder = Path(work)
            command = record["cli"].split()
            if "sample" in record:
                for flag in ["--rules", "-f"]:
                    path = folder / command[command.index(flag) + 1]
                    path.parent.mkdir(parents=True, exist_ok=True)
                    path.write_bytes((repo / path.relative_to(folder)).read_bytes())
            else:
                with ZipFile(site / "assets/examples/masstin" / (key + ".zip")) as z:
                    assert z.namelist() == [record[k] for k in ("fixture", "companion") if k in record]
                    z.extractall(work)
            subprocess.run([binary, *command[1:]], cwd=work, capture_output=True, check=True, timeout=30)
            output = folder / (key + ".csv")
            with output.open() as f:
                rows = list(csv.DictReader(f))
            if "results" in record:
                counts = Counter((r["event_id"], r["event_type"]) for r in rows)
                for eid, kind, expected_count in record["results"]:
                    assert counts.pop((eid, kind), 0) == expected_count, (key, eid, kind)
                assert not counts, (key, counts)
            else:
                assert len(rows) == record["count"], key
                if "first_time" in record:
                    assert rows[0]["time_created"] == record["first_time"], key
                if rows:
                    for col, value in record["row"].items():
                        assert rows[-1][col] == value, (key, col, rows[-1][col], value)
                if "fact" in record:
                    assert record["fact"] in json.loads(output.with_suffix(".masstin").read_text())["hosts"]
            total += 1
    print(total, "offline examples reproduced")
