---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-wer-fault-hangs"
permalink: "/es/artifacts/faramir/windows-wer-fault-hangs/"
title: "Bloqueos de aplicaciones y WER"
description: "Una aplicación que deja de responder y una que termina con error generan pistas distintas. Aquí interesa la rama Hangs."
system: "Windows"
source_path: "Windows Error Reporting\\Hangs · Debugger"
technique: "windows_error_reporting_debugger"
action: "get-wer-fault-hangs"
artifacts: ["windows:persistence:windows_error_reporting_debugger"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1308"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "IFEO y el depurador por imagen", "slug": "windows-image-file-execution-options"}, {"name": "AeDebug tras un fallo", "slug": "windows-aedebug"}, {"name": "Monitor de salida de procesos", "slug": "windows-silent-process-exit"}, {"name": "Depurador administrado de .NET", "slug": "windows-dot-net-debugger"}]
image: "/assets/images/social/faramir.png"
---

Una aplicación que deja de responder y una que termina con error generan pistas distintas. Aquí interesa la rama Hangs.

## Qué contrastar

Busca el informe de bloqueo correspondiente, su identificador y el proceso de diagnóstico del mismo intervalo.
