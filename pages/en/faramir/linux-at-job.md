---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-at-job"
permalink: "/en/artifacts/faramir/linux-at-job/"
title: "One-off at jobs"
description: "Separate the saved environment from the requested command. Owner and scheduled time help identify the job."
system: "Linux"
source_path: "/var/spool/at · /var/spool/cron/atjobs"
technique: "linux:at:job"
action: "get-linux-persistence"
artifacts: ["linux:at:job"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L153"
external: "https://manpages.debian.org/bookworm/at/at.1.en.html"
reference: "Debian · at.1"
related: [{"name": "Per-user crontabs", "slug": "linux-cron-user-spool"}, {"name": "System crontab", "slug": "linux-cron-system-job"}, {"name": "Periodic cron directories", "slug": "linux-cron-periodic"}, {"name": "Anacron catch-up jobs", "slug": "linux-anacron-job"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

Separate the saved environment from the requested command. Owner and scheduled time help identify the job.

## What to check next

Check atd records. The planned and actual start times can differ, particularly after downtime.
