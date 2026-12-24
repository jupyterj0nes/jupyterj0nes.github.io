---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-shell-core"
permalink: "/es/artifacts/caarea/windows-shell-core/"
title: "Shell-Core · Run / RunOnce"
description: "Un 9707 fecha el inicio de la orden."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Microsoft-Windows-Shell-Core/Operational"
artifacts: ["evtx:shell:9707", "evtx:shell:9708"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Un 9707 fecha el inicio de la orden. Alinea el usuario y el texto con el hijo de explorer.exe y comprueba 9708. Para recuperar el contenido de la clave utiliza Faramir.
