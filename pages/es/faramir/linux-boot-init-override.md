---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-boot-init-override"
permalink: "/es/artifacts/faramir/linux-boot-init-override/"
title: "Selección de init en GRUB"
description: "El fichero de valores predeterminados y el menú generado pueden corresponder a revisiones distintas. Distingue la entrada normal de una opción de recuperación."
system: "Linux"
source_path: "/etc/default/grub · /boot/grub/grub.cfg · init / rdinit"
technique: "linux:boot:init_override"
action: "get-linux-persistence"
artifacts: ["linux:boot:init_override"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L345"
external: "https://docs.kernel.org/admin-guide/kernel-parameters.html"
reference: "Linux · Kernel parameters"
related: [{"name": "Scripts de inicio SysV", "slug": "linux-sysv-init-script"}, {"name": "Órdenes de rc.local", "slug": "linux-boot-rc-local"}, {"name": "Contenido de initramfs", "slug": "linux-initramfs"}]
image: "/assets/images/social/faramir.png"
---

El fichero de valores predeterminados y el menú generado pueden corresponder a revisiones distintas. Distingue la entrada normal de una opción de recuperación.

## Qué contrastar

Contrasta la línea de núcleo registrada durante el arranque con la entrada seleccionada, si se conserva.
