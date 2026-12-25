---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-sysctl-kernel-helper"
permalink: "/es/artifacts/faramir/linux-sysctl-kernel-helper/"
title: "Programas auxiliares del núcleo"
description: "Distingue la opción de carga de módulos de la de conexión de dispositivos. Ambas pueden aparecer bajo una sola etiqueta."
system: "Linux"
source_path: "/etc/sysctl.conf · /etc/sysctl.d · kernel.modprobe / kernel.hotplug"
technique: "linux:sysctl:kernel_helper"
action: "get-linux-persistence"
artifacts: ["linux:sysctl:kernel_helper"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L350"
external: "https://docs.kernel.org/admin-guide/sysctl/kernel.html"
reference: "Linux · Kernel sysctl"
related: [{"name": "Lista de módulos del kernel", "slug": "linux-kernel-module-load"}, {"name": "Directivas de modprobe", "slug": "linux-modprobe-install-command"}, {"name": "Gestión de volcados del núcleo", "slug": "linux-sysctl-core-pattern"}]
image: "/assets/images/social/faramir.png"
---

Distingue la opción de carga de módulos de la de conexión de dispositivos. Ambas pueden aparecer bajo una sola etiqueta.

## Qué contrastar

Compara el fichero persistente con los valores recogidos en vivo y la versión del núcleo. Documenta cuál de las dos fuentes tienes.
