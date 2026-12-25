---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-systemd-timer"
permalink: "/es/artifacts/faramir/linux-systemd-timer/"
title: "Temporizadores de systemd"
description: "El temporizador aporta la programación y otra unidad contiene la acción. Comprueba el vínculo antes de asumir que ambos nombres coinciden."
system: "Linux"
source_path: "systemd · *.timer · Unit / OnCalendar"
technique: "linux:systemd:timer"
action: "get-linux-persistence"
artifacts: ["linux:systemd:timer"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/systemd.rs#L171"
external: "https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html"
reference: "systemd.timer"
related: [{"name": "Servicios de systemd", "slug": "linux-systemd-service"}, {"name": "Sockets de systemd", "slug": "linux-systemd-socket"}, {"name": "Unidades de ruta de systemd", "slug": "linux-systemd-path"}, {"name": "Generadores de systemd", "slug": "linux-systemd-generator"}]
image: "/assets/images/social/faramir.png"
execution: "linux-cron-systemd-persistence"
example: "faramir-linux-timeline"
---

El temporizador aporta la programación y otra unidad contiene la acción. Comprueba el vínculo antes de asumir que ambos nombres coinciden.

## Qué contrastar

Relaciona sus registros dentro del mismo arranque. Un disparo del temporizador puede no producir un proceso nuevo si el servicio sigue activo.
