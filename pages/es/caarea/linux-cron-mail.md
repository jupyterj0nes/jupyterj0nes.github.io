---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-linux-cron-mail"
permalink: "/es/artifacts/caarea/linux-cron-mail/"
title: "cron · mbox"
description: "El asunto del mensaje puede conservar la orden aunque se hayan rotado los logs."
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

El asunto del mensaje puede conservar la orden aunque se hayan rotado los logs. La hora del correo puede ser posterior al inicio. Revisa el cuerpo en busca de errores antes de informar del resultado.
