---
layout: "faramir-source"
lang: "es"
ref: "fa-linux-sysctl-core-pattern"
permalink: "/es/artifacts/faramir/linux-sysctl-core-pattern/"
title: "Gestión de volcados del núcleo"
description: "La fila describe un programa encargado de gestionar volcados. Los recolectores de errores de la distribución pueden explicar la referencia."
system: "Linux"
source_path: "/etc/sysctl.conf · /etc/sysctl.d · kernel.core_pattern"
technique: "linux:sysctl:core_pattern"
action: "get-linux-persistence"
artifacts: ["linux:sysctl:core_pattern"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L347"
external: "https://man7.org/linux/man-pages/man5/core.5.html"
reference: "core(5)"
related: [{"name": "Programas auxiliares del núcleo", "slug": "linux-sysctl-kernel-helper"}]
image: "/assets/images/social/faramir.png"
---

La fila describe un programa encargado de gestionar volcados. Los recolectores de errores de la distribución pueden explicar la referencia.

## Qué contrastar

Identifica el gestor instalado y relaciona un posible uso con los fallos de proceso registrados durante el arranque.
