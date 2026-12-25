---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-systemd-service"
permalink: "/es/artifacts/faramir/linux-systemd-service/"
title: "Servicios de systemd"
description: "Dos unidades con el mismo nombre pueden proceder del paquete y de una personalización local. Anota el ámbito y recupera también los fragmentos de configuración."
system: "Linux"
source_path: "/etc/systemd/system · /usr/lib/systemd/system · ~/.config/systemd/user · .service"
technique: "linux:systemd:service"
action: "get-linux-persistence"
artifacts: ["linux:systemd:service"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/systemd.rs#L87"
external: "https://www.freedesktop.org/software/systemd/man/latest/systemd.service.html"
reference: "systemd.service"
related: [{"name": "Temporizadores de systemd", "slug": "linux-systemd-timer"}, {"name": "Sockets de systemd", "slug": "linux-systemd-socket"}, {"name": "Unidades de ruta de systemd", "slug": "linux-systemd-path"}, {"name": "Generadores de systemd", "slug": "linux-systemd-generator"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
example: "faramir-linux-timeline"
---

Dos unidades con el mismo nombre pueden proceder del paquete y de una personalización local. Anota el ámbito y recupera también los fragmentos de configuración.

## Qué contrastar

Reconstruye la unidad efectiva antes de comparar sus órdenes con el diario del arranque investigado.
