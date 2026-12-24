---
samples: ["linux:systemd:timer_triggered"]
layout: "caarea-source"
lang: "en"
ref: "ca-linux-timer"
permalink: "/en/artifacts/caarea/linux-timer/"
title: "systemd · stamp"
description: "A persistent timer stores the last trigger in the stamp mtime."
system: "Linux"
guide: "linux-cron-systemd-persistence"
guide_ref: "linux-cron-systemd-persistence"
source_path: "/var/lib/systemd/timers/stamp-*"
artifacts: ["linux:systemd:timer_triggered"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/timer_stamp.rs"
external: "https://man7.org/linux/man-pages/man5/systemd.timer.5.html"
reference: "systemd.timer.5"
image: "/assets/images/social/caarea.png"
---

A persistent timer stores the last trigger in the stamp mtime. Identify the target service and check for a start. A subsequent trigger replaces the previous time.
