---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-font-drivers"
permalink: "/es/artifacts/faramir/windows-font-drivers/"
title: "Controladores de fuentes"
description: "Esta rama registra controladores. El listado de tipografías instaladas responde a otra pregunta."
system: "Windows"
source_path: "Windows NT\\CurrentVersion\\Font Drivers"
technique: "font_driver"
action: "get-font-drivers"
artifacts: ["windows:persistence:font_driver"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L152"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Códecs y controladores multimedia", "slug": "windows-codec-drivers"}]
image: "/assets/images/social/faramir.png"
---

Esta rama registra controladores. El listado de tipografías instaladas responde a otra pregunta.

## Qué contrastar

Resuelve el nombre de la biblioteca en el volumen original y contrasta su procedencia con el software de impresión o diseño.
