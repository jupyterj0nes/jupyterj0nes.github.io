---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-bits-jobs"
permalink: "/es/artifacts/faramir/windows-bits-jobs/"
title: "Trabajos y notificaciones de BITS"
description: "Una transferencia y un programa de notificación son piezas distintas de un trabajo. Agrúpalas por identificador y propietario cuando estén disponibles."
system: "Windows"
source_path: "Microsoft\\Network\\Downloader · qmgr.db / qmgr0.dat / qmgr1.dat"
technique: "bits_job"
action: "get-bits-jobs"
artifacts: ["windows:persistence:bits_job"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/bits.rs#L505"
external: "https://learn.microsoft.com/en-us/windows/win32/bits/life-cycle-of-a-bits-job"
reference: "Microsoft · BITS"
related: [{"name": "Tareas programadas en TaskCache y XML", "slug": "windows-scheduled-tasks"}, {"name": "Suscripciones permanentes de WMI", "slug": "windows-wmi-subscriptions"}]
image: "/assets/images/social/faramir.png"
execution: "windows-other-execution-events"
---

Una transferencia y un programa de notificación son piezas distintas de un trabajo. Agrúpalas por identificador y propietario cuando estén disponibles.

## Qué contrastar

Contrasta el estado con el registro operativo de BITS y con el archivo local. Una fila de una página antigua puede corresponder a un trabajo ya retirado.
