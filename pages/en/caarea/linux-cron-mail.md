---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-linux-cron-mail"
permalink: "/en/artifacts/caarea/linux-cron-mail/"
title: "cron · mbox"
description: "A message subject can preserve the command after log rotation."
system: "Linux"
guide: "linux-cron-systemd-persistence"
guide_ref: "linux-cron-systemd-persistence"
source_path: "/var/mail/* · /var/spool/mail/*"
artifacts: ["linux:cron:mail"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/linux/cloudinit.rs"
external: "https://man7.org/linux/man-pages/man5/crontab.5.html"
reference: "crontab.5"
image: "/assets/images/social/caarea.png"
---

A message subject can preserve the command after log rotation. Mail time can lag behind launch. Check the body for errors before reporting the outcome.
