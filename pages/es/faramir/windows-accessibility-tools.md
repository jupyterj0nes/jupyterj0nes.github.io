---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-accessibility-tools"
permalink: "/es/artifacts/faramir/windows-accessibility-tools/"
title: "Herramientas de accesibilidad"
description: "El nombre bajo ATs identifica la herramienta registrada. Conserva la ruta del programa y el producto al que pertenece."
system: "Windows"
source_path: "Accessibility\\ATs · StartExe"
technique: "accessibility_tool"
action: "get-accessibility-tools"
artifacts: ["windows:persistence:accessibility_tool"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L332"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "BootExecute y SetupExecute", "slug": "windows-boot-execute"}, {"name": "Verificación del arranque", "slug": "windows-boot-verification-program"}, {"name": "Shell alternativo de modo seguro", "slug": "windows-safe-boot-alternate-shell"}]
image: "/assets/images/social/faramir.png"
---

El nombre bajo ATs identifica la herramienta registrada. Conserva la ruta del programa y el producto al que pertenece.

## Qué contrastar

Valida la instalación con el inventario de accesibilidad y relaciona cualquier ejecución con su sesión concreta.
