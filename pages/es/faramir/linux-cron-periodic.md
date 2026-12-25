---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-cron-periodic"
permalink: "/es/artifacts/faramir/linux-cron-periodic/"
title: "Directorios periódicos de cron"
description: "El sufijo de la etiqueta identifica el directorio. Un fichero en cron.daily aporta una frecuencia nominal. La hora depende del planificador del equipo."
system: "Linux"
source_path: "/etc/cron.hourly · /etc/cron.daily · /etc/cron.weekly · /etc/cron.monthly"
technique: "linux:cron:periodic"
action: "get-linux-persistence"
artifacts: ["linux:cron:periodic:cron.hourly", "linux:cron:periodic:cron.daily", "linux:cron:periodic:cron.weekly", "linux:cron:periodic:cron.monthly"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/cron.rs#L258"
external: "https://man7.org/linux/man-pages/man5/crontab.5.html"
reference: "crontab(5)"
related: [{"name": "Crontab de usuario", "slug": "linux-cron-user-spool"}, {"name": "Crontab del sistema", "slug": "linux-cron-system-job"}, {"name": "Ejecuciones pendientes de anacron", "slug": "linux-anacron-job"}, {"name": "Trabajos puntuales de at", "slug": "linux-at-job"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
example: "faramir-linux-timeline"
---

El sufijo de la etiqueta identifica el directorio. Un fichero en cron.daily aporta una frecuencia nominal. La hora depende del planificador del equipo.

## Qué contrastar

Comprueba el mecanismo que recorre la carpeta, sus reglas de nombres y el permiso de ejecución del fichero.
