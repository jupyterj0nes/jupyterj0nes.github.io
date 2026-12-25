---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-dot-net-debugger"
permalink: "/es/artifacts/faramir/windows-dot-net-debugger/"
title: "Depurador administrado de .NET"
description: "Una estación con herramientas de desarrollo puede registrar un depurador administrado además de AeDebug. Separa las dos configuraciones."
system: "Windows"
source_path: "Microsoft\\.NETFramework · DbgManagedDebugger"
technique: "dotnet_managed_debugger"
action: "get-dot-net-debugger"
artifacts: ["windows:persistence:dotnet_managed_debugger"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L318"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "IFEO y el depurador por imagen", "slug": "windows-image-file-execution-options"}, {"name": "AeDebug tras un fallo", "slug": "windows-aedebug"}, {"name": "Bloqueos de aplicaciones y WER", "slug": "windows-wer-fault-hangs"}, {"name": "Monitor de salida de procesos", "slug": "windows-silent-process-exit"}]
image: "/assets/images/social/faramir.png"
---

Una estación con herramientas de desarrollo puede registrar un depurador administrado además de AeDebug. Separa las dos configuraciones.

## Qué contrastar

Verifica la edición del entorno de desarrollo y busca un error del CLR en la misma franja horaria.
