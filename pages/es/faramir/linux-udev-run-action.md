---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-udev-run-action"
permalink: "/es/artifacts/faramir/linux-udev-run-action/"
title: "Acciones de udev"
description: "La acción solo tiene sentido junto con las condiciones del dispositivo. Conserva el nombre, la prioridad y la versión de la regla."
system: "Linux"
source_path: "/etc/udev/rules.d · /usr/lib/udev/rules.d · RUN"
technique: "linux:udev:run_action"
action: "get-linux-persistence"
artifacts: ["linux:udev:run_action"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/udev.rs#L49"
external: "https://www.freedesktop.org/software/systemd/man/latest/udev.html"
reference: "systemd · udev"
related: [{"name": "Scripts de eventos de red", "slug": "linux-network-hook-script"}]
image: "/assets/images/social/faramir.png"
---

La acción solo tiene sentido junto con las condiciones del dispositivo. Conserva el nombre, la prioridad y la versión de la regla.

## Qué contrastar

Busca en el diario un dispositivo que cumpla esas condiciones y vincula su aparición con el servicio implicado.
