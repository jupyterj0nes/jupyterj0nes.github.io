---
samples: ["evtx:defender:5007"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-defender-events"
permalink: "/es/artifacts/caarea/windows-defender-events/"
title: "Defender Operational"
description: "Separa la detección de la respuesta."
system: "Windows"
guide: "windows-defender-execution-traces"
guide_ref: "windows-defender-execution-traces"
source_path: "Microsoft-Windows-Windows Defender/Operational"
search_ids: "1006 1007 1008 1015 1116 1117 1118 1119 5001 5007"
artifacts: ["evtx:defender:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Separa la detección de la respuesta. Alinea 1116 y 1117 por identificador y hora. Un 5007 corresponde a un cambio de configuración y puede aparecer durante una actualización normal.
