---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-anacron-job"
permalink: "/es/artifacts/faramir/linux-anacron-job/"
title: "Ejecuciones pendientes de anacron"
description: "Una tarea periódica puede arrancar poco después de encender el equipo aunque lleve días pendiente. Conserva el identificador de trabajo."
system: "Linux"
source_path: "/etc/anacrontab · /var/spool/anacron/"
technique: "linux:anacron:job"
action: "get-linux-persistence"
artifacts: ["linux:anacron:job"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/cron.rs#L221"
external: "https://manpages.debian.org/bookworm/anacron/anacrontab.5.en.html"
reference: "Debian · anacrontab.5"
related: [{"name": "Crontab de usuario", "slug": "linux-cron-user-spool"}, {"name": "Crontab del sistema", "slug": "linux-cron-system-job"}, {"name": "Directorios periódicos de cron", "slug": "linux-cron-periodic"}, {"name": "Trabajos puntuales de at", "slug": "linux-at-job"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

Una tarea periódica puede arrancar poco después de encender el equipo aunque lleve días pendiente. Conserva el identificador de trabajo.

## Qué contrastar

Relaciona la marca del spool con la disponibilidad de la máquina y la siguiente entrada del servicio en el diario.
