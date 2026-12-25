---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-systemd-timer"
permalink: "/en/artifacts/faramir/linux-systemd-timer/"
title: "systemd timers"
description: "The timer supplies the schedule while a different unit supplies the action. Verify the link before assuming their names match."
system: "Linux"
source_path: "systemd · *.timer · Unit / OnCalendar"
technique: "linux:systemd:timer"
action: "get-linux-persistence"
artifacts: ["linux:systemd:timer"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/systemd.rs#L171"
external: "https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html"
reference: "systemd.timer"
related: [{"name": "systemd services", "slug": "linux-systemd-service"}, {"name": "systemd sockets", "slug": "linux-systemd-socket"}, {"name": "systemd path units", "slug": "linux-systemd-path"}, {"name": "systemd generators", "slug": "linux-systemd-generator"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
example: "faramir-linux-timeline"
---

The timer supplies the schedule while a different unit supplies the action. Verify the link before assuming their names match.

## What to check next

Correlate both units within the same boot. A timer firing may produce no new process if the service is already active.
