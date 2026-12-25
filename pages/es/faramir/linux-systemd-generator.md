---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-systemd-generator"
permalink: "/es/artifacts/faramir/linux-systemd-generator/"
title: "Generadores de systemd"
description: "El archivo del generador y las unidades que produce tienen ciclos de vida distintos. Una imagen de disco puede conservar solo el primero."
system: "Linux"
source_path: "/etc/systemd/system-generators · /usr/lib/systemd/system-generators · user-generators"
technique: "linux:systemd:generator"
action: "get-linux-persistence"
artifacts: ["linux:systemd:generator"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/systemd.rs#L279"
external: "https://www.freedesktop.org/software/systemd/man/latest/systemd.generator.html"
reference: "systemd.generator"
related: [{"name": "Servicios de systemd", "slug": "linux-systemd-service"}, {"name": "Temporizadores de systemd", "slug": "linux-systemd-timer"}, {"name": "Sockets de systemd", "slug": "linux-systemd-socket"}, {"name": "Unidades de ruta de systemd", "slug": "linux-systemd-path"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
---

El archivo del generador y las unidades que produce tienen ciclos de vida distintos. Una imagen de disco puede conservar solo el primero.

## Qué contrastar

Busca las unidades generadas en la adquisición de estado volátil y comprueba a qué paquete pertenecía el generador.
