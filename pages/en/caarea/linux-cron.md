---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-cron"
permalink: "/en/artifacts/caarea/linux-cron/"
title: "cron · CMD"
description: "Locate the user and command handed to the shell."
system: "Linux"
guide: "linux-cron-systemd-persistence"
guide_ref: "linux-cron-systemd-persistence"
source_path: "/var/log/cron · syslog · journal"
artifacts: ["linux:journal:cron", "linux:syslog:cron"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/syslog.rs"
external: "https://man7.org/linux/man-pages/man5/crontab.5.html"
reference: "crontab.5"
image: "/assets/images/social/caarea.png"
---

Locate the user and command handed to the shell. Check for forwarding if the message appears in both journal and syslog. Look for the child process or job output to assess the result.
