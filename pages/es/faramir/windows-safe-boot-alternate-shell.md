---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-safe-boot-alternate-shell"
permalink: "/es/artifacts/faramir/windows-safe-boot-alternate-shell/"
title: "Shell alternativo de modo seguro"
description: "La configuración describe un modo de arranque concreto. Sepárala del shell de las sesiones ordinarias al redactar la cronología."
system: "Windows"
source_path: "SYSTEM · Control\\SafeBoot · AlternateShell"
technique: "safeboot_alternateshell"
action: "get-safe-boot-alternate-shell"
artifacts: ["windows:persistence:safeboot_alternateshell"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L619"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "BootExecute y SetupExecute", "slug": "windows-boot-execute"}, {"name": "Verificación del arranque", "slug": "windows-boot-verification-program"}, {"name": "Herramientas de accesibilidad", "slug": "windows-accessibility-tools"}]
image: "/assets/images/social/faramir.png"
---

La configuración describe un modo de arranque concreto. Sepárala del shell de las sesiones ordinarias al redactar la cronología.

## Qué contrastar

Busca en las evidencias del arranque afectado si se utilizó esa modalidad y qué proceso abrió la sesión.
