---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-at-job"
permalink: "/es/artifacts/faramir/linux-at-job/"
title: "Trabajos puntuales de at"
description: "Separa el entorno guardado en el fichero de la orden solicitada. El propietario y la hora prevista ayudan a identificar el trabajo."
system: "Linux"
source_path: "/var/spool/at · /var/spool/cron/atjobs"
technique: "linux:at:job"
action: "get-linux-persistence"
artifacts: ["linux:at:job"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L153"
external: "https://manpages.debian.org/bookworm/at/at.1.en.html"
reference: "Debian · at.1"
related: [{"name": "Crontab de usuario", "slug": "linux-cron-user-spool"}, {"name": "Crontab del sistema", "slug": "linux-cron-system-job"}, {"name": "Directorios periódicos de cron", "slug": "linux-cron-periodic"}, {"name": "Ejecuciones pendientes de anacron", "slug": "linux-anacron-job"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

Separa el entorno guardado en el fichero de la orden solicitada. El propietario y la hora prevista ayudan a identificar el trabajo.

## Qué contrastar

Revisa los registros de atd. El momento previsto y el de ejecución pueden diferir, especialmente tras una parada del equipo.
