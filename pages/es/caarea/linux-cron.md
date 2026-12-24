---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-cron"
permalink: "/es/artifacts/caarea/linux-cron/"
title: "cron · CMD"
description: "Localiza el usuario y el texto enviados al intérprete."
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

Localiza el usuario y el texto enviados al intérprete. Si el mismo mensaje aparece en journal y syslog comprueba si hay reenvío. Para conocer el resultado busca el proceso o la salida del trabajo.
