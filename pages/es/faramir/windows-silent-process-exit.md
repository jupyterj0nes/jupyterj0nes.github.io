---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-silent-process-exit"
permalink: "/es/artifacts/faramir/windows-silent-process-exit/"
title: "Monitor de salida de procesos"
description: "La subclave nombra la imagen vigilada y el valor nombra el monitor. Pueden tener nombres y rutas sin ninguna relación aparente."
system: "Windows"
source_path: "SilentProcessExit · MonitorProcess"
technique: "silent_process_exit_monitor"
action: "get-silent-process-exit"
artifacts: ["windows:persistence:silent_process_exit_monitor"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1810"
external: "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/registry-entries-for-silent-process-exit"
reference: "Microsoft · Silent process exit"
related: [{"name": "IFEO y el depurador por imagen", "slug": "windows-image-file-execution-options"}, {"name": "AeDebug tras un fallo", "slug": "windows-aedebug"}, {"name": "Bloqueos de aplicaciones y WER", "slug": "windows-wer-fault-hangs"}, {"name": "Depurador administrado de .NET", "slug": "windows-dot-net-debugger"}]
image: "/assets/images/social/faramir.png"
---

La subclave nombra la imagen vigilada y el valor nombra el monitor. Pueden tener nombres y rutas sin ninguna relación aparente.

## Qué contrastar

Comprueba el estado de supervisión de esa imagen y sitúa los eventos de terminación antes de la posible apertura del monitor.
