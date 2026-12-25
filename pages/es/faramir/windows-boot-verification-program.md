---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-boot-verification-program"
permalink: "/es/artifacts/faramir/windows-boot-verification-program/"
title: "Verificación del arranque"
description: "Comprueba qué valor produjo la fila. Esta categoría incluye el programa de verificación y una referencia distinta del administrador de servicios."
system: "Windows"
source_path: "SYSTEM · Control\\BootVerificationProgram / ServiceControlManagerExtension"
technique: "boot_verification_program"
action: "get-boot-verification-program"
artifacts: ["windows:persistence:boot_verification_program"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L296"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "BootExecute y SetupExecute", "slug": "windows-boot-execute"}, {"name": "Shell alternativo de modo seguro", "slug": "windows-safe-boot-alternate-shell"}, {"name": "Herramientas de accesibilidad", "slug": "windows-accessibility-tools"}]
image: "/assets/images/social/faramir.png"
---

Comprueba qué valor produjo la fila. Esta categoría incluye el programa de verificación y una referencia distinta del administrador de servicios.

## Qué contrastar

Identifica el ControlSet activo y contrasta el componente con el mantenimiento del sistema y los registros de ese arranque.
