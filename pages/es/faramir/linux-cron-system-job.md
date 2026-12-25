---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-cron-system-job"
permalink: "/es/artifacts/faramir/linux-cron-system-job/"
title: "Crontab del sistema"
description: "El fichero puede pertenecer a root y la tarea ejecutarse con otra cuenta. Lee el campo de usuario de la línea que produjo el hallazgo."
system: "Linux"
source_path: "/etc/crontab · /etc/cron.d/"
technique: "linux:cron:system_job"
action: "get-linux-persistence"
artifacts: ["linux:cron:system_job"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/cron.rs#L72"
external: "https://man7.org/linux/man-pages/man5/crontab.5.html"
reference: "crontab(5)"
related: [{"name": "Crontab de usuario", "slug": "linux-cron-user-spool"}, {"name": "Directorios periódicos de cron", "slug": "linux-cron-periodic"}, {"name": "Ejecuciones pendientes de anacron", "slug": "linux-anacron-job"}, {"name": "Trabajos puntuales de at", "slug": "linux-at-job"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
example: "faramir-linux-timeline"
---

El fichero puede pertenecer a root y la tarea ejecutarse con otra cuenta. Lee el campo de usuario de la línea que produjo el hallazgo.

## Qué contrastar

Contrasta la programación con los registros de cron y busca la creación del proceso en audit si está disponible.
