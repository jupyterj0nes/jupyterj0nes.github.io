---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-anacron-job"
permalink: "/en/artifacts/faramir/linux-anacron-job/"
title: "Anacron catch-up jobs"
description: "A periodic job may start shortly after power-on even when it was due days earlier. Preserve its job identifier."
system: "Linux"
source_path: "/etc/anacrontab · /var/spool/anacron/"
technique: "linux:anacron:job"
action: "get-linux-persistence"
artifacts: ["linux:anacron:job"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/cron.rs#L221"
external: "https://manpages.debian.org/bookworm/anacron/anacrontab.5.en.html"
reference: "Debian · anacrontab.5"
related: [{"name": "Per-user crontabs", "slug": "linux-cron-user-spool"}, {"name": "System crontab", "slug": "linux-cron-system-job"}, {"name": "Periodic cron directories", "slug": "linux-cron-periodic"}, {"name": "One-off at jobs", "slug": "linux-at-job"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

A periodic job may start shortly after power-on even when it was due days earlier. Preserve its job identifier.

## What to check next

Compare the spool stamp with host availability and the next service entry in the journal.
