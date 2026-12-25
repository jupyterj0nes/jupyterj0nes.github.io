---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-systemd-generator"
permalink: "/en/artifacts/faramir/linux-systemd-generator/"
title: "systemd generators"
description: "A generator and the units it emits have different lifetimes. A disk image may preserve only the generator."
system: "Linux"
source_path: "/etc/systemd/system-generators · /usr/lib/systemd/system-generators · user-generators"
technique: "linux:systemd:generator"
action: "get-linux-persistence"
artifacts: ["linux:systemd:generator"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/systemd.rs#L279"
external: "https://www.freedesktop.org/software/systemd/man/latest/systemd.generator.html"
reference: "systemd.generator"
related: [{"name": "systemd services", "slug": "linux-systemd-service"}, {"name": "systemd timers", "slug": "linux-systemd-timer"}, {"name": "systemd sockets", "slug": "linux-systemd-socket"}, {"name": "systemd path units", "slug": "linux-systemd-path"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

A generator and the units it emits have different lifetimes. A disk image may preserve only the generator.

## What to check next

Look for generated units in volatile-state collection and identify the package that supplied the generator.
