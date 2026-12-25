---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-aedebug"
permalink: "/es/artifacts/faramir/windows-aedebug/"
title: "AeDebug tras un fallo"
description: "Un depurador de 32 bits puede coexistir con otro de 64. Conserva la vista en la que apareció la entrada antes de contar cambios."
system: "Windows"
source_path: "Software\\Microsoft\\Windows NT\\CurrentVersion\\AeDebug"
technique: "aedebug_custom_debugger"
action: "get-aedebug"
artifacts: ["windows:persistence:aedebug_custom_debugger"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1303"
external: "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/enabling-postmortem-debugging"
reference: "Microsoft · Postmortem debugging"
related: [{"name": "IFEO y el depurador por imagen", "slug": "windows-image-file-execution-options"}, {"name": "Bloqueos de aplicaciones y WER", "slug": "windows-wer-fault-hangs"}, {"name": "Monitor de salida de procesos", "slug": "windows-silent-process-exit"}, {"name": "Depurador administrado de .NET", "slug": "windows-dot-net-debugger"}]
image: "/assets/images/social/faramir.png"
---

Un depurador de 32 bits puede coexistir con otro de 64. Conserva la vista en la que apareció la entrada antes de contar cambios.

## Qué contrastar

Cruza el informe de error con la arquitectura de la aplicación y la hora de creación del proceso de diagnóstico.
