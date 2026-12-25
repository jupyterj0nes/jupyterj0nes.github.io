---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-kernel-module-load"
permalink: "/es/artifacts/faramir/linux-kernel-module-load/"
title: "Lista de módulos del kernel"
description: "La configuración conserva un nombre de módulo. Una imagen puede contener versiones para varios núcleos instalados."
system: "Linux"
source_path: "/etc/modules · /etc/modules-load.d/ · /usr/lib/modules-load.d/"
technique: "linux:kernel:module_load"
action: "get-linux-persistence"
artifacts: ["linux:kernel:module_load"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/modules.rs#L70"
external: "https://www.freedesktop.org/software/systemd/man/latest/modules-load.d.html"
reference: "modules-load.d"
related: [{"name": "Directivas de modprobe", "slug": "linux-modprobe-install-command"}, {"name": "Programas auxiliares del núcleo", "slug": "linux-sysctl-kernel-helper"}]
image: "/assets/images/social/faramir.png"
---

La configuración conserva un nombre de módulo. Una imagen puede contener versiones para varios núcleos instalados.

## Qué contrastar

Identifica el kernel del arranque afectado y contrasta sus mensajes con la lista de módulos de la captura en vivo.
