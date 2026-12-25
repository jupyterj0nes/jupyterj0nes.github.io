---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-boot-execute"
permalink: "/es/artifacts/faramir/windows-boot-execute/"
title: "BootExecute y SetupExecute"
description: "Preserva el orden y las cadenas completas del valor múltiple. Las comprobaciones de disco pueden explicar parte del contenido."
system: "Windows"
source_path: "SYSTEM · Control\\Session Manager · BootExecute / SetupExecute"
technique: "boot_execute"
action: "get-boot-execute"
artifacts: ["windows:persistence:boot_execute"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1737"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Verificación del arranque", "slug": "windows-boot-verification-program"}, {"name": "Shell alternativo de modo seguro", "slug": "windows-safe-boot-alternate-shell"}, {"name": "Herramientas de accesibilidad", "slug": "windows-accessibility-tools"}]
image: "/assets/images/social/faramir.png"
---

Preserva el orden y las cadenas completas del valor múltiple. Las comprobaciones de disco pueden explicar parte del contenido.

## Qué contrastar

Consulta el historial de mantenimiento y los eventos de arranque. Un cambio posterior en Session Manager puede mover la fecha de la clave.
