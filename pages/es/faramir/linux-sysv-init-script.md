---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-sysv-init-script"
permalink: "/es/artifacts/faramir/linux-sysv-init-script/"
title: "Scripts de inicio SysV"
description: "El script y los enlaces de los niveles de ejecución aportan información complementaria. Varios enlaces pueden apuntar al mismo archivo."
system: "Linux"
source_path: "/etc/init.d/ · /etc/rc.d/init.d/ · /etc/rc*.d/"
technique: "linux:sysv:init_script"
action: "get-linux-persistence"
artifacts: ["linux:sysv:init_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L176"
external: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/docs/techniques.md#linux"
reference: "Faramir · Linux"
related: [{"name": "Órdenes de rc.local", "slug": "linux-boot-rc-local"}, {"name": "Selección de init en GRUB", "slug": "linux-boot-init-override"}, {"name": "Contenido de initramfs", "slug": "linux-initramfs"}]
image: "/assets/images/social/faramir.png"
---

El script y los enlaces de los niveles de ejecución aportan información complementaria. Varios enlaces pueden apuntar al mismo archivo.

## Qué contrastar

Reconstruye el nivel o destino de arranque y comprueba si el sistema utilizaba una capa de compatibilidad.
