---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-boot-rc-local"
permalink: "/es/artifacts/faramir/linux-boot-rc-local/"
title: "Órdenes de rc.local"
description: "El lector conserva el número de línea. Recupera el bloque completo porque una condición o una salida anterior puede cambiar qué partes se alcanzan."
system: "Linux"
source_path: "/etc/rc.local · /etc/rc.d/rc.local"
technique: "linux:boot:rc_local"
action: "get-linux-persistence"
artifacts: ["linux:boot:rc_local"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/profiles.rs#L151"
external: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/docs/techniques.md#linux"
reference: "Faramir · Linux"
related: [{"name": "Scripts de inicio SysV", "slug": "linux-sysv-init-script"}, {"name": "Selección de init en GRUB", "slug": "linux-boot-init-override"}, {"name": "Contenido de initramfs", "slug": "linux-initramfs"}]
image: "/assets/images/social/faramir.png"
---

El lector conserva el número de línea. Recupera el bloque completo porque una condición o una salida anterior puede cambiar qué partes se alcanzan.

## Qué contrastar

Comprueba si el arranque de esa distribución procesó el fichero y revisa el resultado registrado.
