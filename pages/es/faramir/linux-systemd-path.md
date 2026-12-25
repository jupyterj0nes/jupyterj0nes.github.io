---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-systemd-path"
permalink: "/es/artifacts/faramir/linux-systemd-path/"
title: "Unidades de ruta de systemd"
description: "Conserva la condición exacta. La existencia de una ruta y un cambio en su contenido son hechos diferentes."
system: "Linux"
source_path: "systemd · *.path · PathChanged / PathExists"
technique: "linux:systemd:path"
action: "get-linux-persistence"
artifacts: ["linux:systemd:path"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/systemd.rs#L241"
external: "https://www.freedesktop.org/software/systemd/man/latest/systemd.path.html"
reference: "systemd.path"
related: [{"name": "Servicios de systemd", "slug": "linux-systemd-service"}, {"name": "Temporizadores de systemd", "slug": "linux-systemd-timer"}, {"name": "Sockets de systemd", "slug": "linux-systemd-socket"}, {"name": "Generadores de systemd", "slug": "linux-systemd-generator"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

Conserva la condición exacta. La existencia de una ruta y un cambio en su contenido son hechos diferentes.

## Qué contrastar

Compara los metadatos del objeto observado con la activación del servicio. Una imagen final difícilmente explica todas las transiciones.
