---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-systemd-socket"
permalink: "/es/artifacts/faramir/linux-systemd-socket/"
title: "Sockets de systemd"
description: "Una escucha puede pertenecer al gestor de servicios mientras la aplicación todavía está inactiva. Anota la ruta local o el extremo de red de la unidad."
system: "Linux"
source_path: "systemd · *.socket · ListenStream / ListenDatagram"
technique: "linux:systemd:socket"
action: "get-linux-persistence"
artifacts: ["linux:systemd:socket"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/systemd.rs#L241"
external: "https://www.freedesktop.org/software/systemd/man/latest/systemd.socket.html"
reference: "systemd.socket"
related: [{"name": "Servicios de systemd", "slug": "linux-systemd-service"}, {"name": "Temporizadores de systemd", "slug": "linux-systemd-timer"}, {"name": "Unidades de ruta de systemd", "slug": "linux-systemd-path"}, {"name": "Generadores de systemd", "slug": "linux-systemd-generator"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

Una escucha puede pertenecer al gestor de servicios mientras la aplicación todavía está inactiva. Anota la ruta local o el extremo de red de la unidad.

## Qué contrastar

Comprueba el servicio asociado y busca activaciones en el diario antes de relacionar una conexión con un proceso.
