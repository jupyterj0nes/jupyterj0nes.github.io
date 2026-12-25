---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-cron-user-spool"
permalink: "/es/artifacts/faramir/linux-cron-user-spool/"
title: "Crontab de usuario"
description: "En el spool de usuario la cuenta se deduce del fichero. Interpretar la primera palabra del comando como usuario desplaza los campos."
system: "Linux"
source_path: "/var/spool/cron/crontabs/ · /var/spool/cron/"
technique: "linux:cron:user_spool"
action: "get-linux-persistence"
artifacts: ["linux:cron:user_spool"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/cron.rs#L133"
external: "https://man7.org/linux/man-pages/man5/crontab.5.html"
reference: "crontab(5)"
related: [{"name": "Crontab del sistema", "slug": "linux-cron-system-job"}, {"name": "Directorios periódicos de cron", "slug": "linux-cron-periodic"}, {"name": "Ejecuciones pendientes de anacron", "slug": "linux-anacron-job"}, {"name": "Trabajos puntuales de at", "slug": "linux-at-job"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

En el spool de usuario la cuenta se deduce del fichero. Interpretar la primera palabra del comando como usuario desplaza los campos.

## Qué contrastar

Recupera la zona horaria del equipo y compara la orden con el registro del demonio cron para esa cuenta.
