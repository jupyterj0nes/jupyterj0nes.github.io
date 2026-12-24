---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-print"
permalink: "/es/artifacts/caarea/windows-print/"
title: "PrintService"
description: "Distingue la incorporación de un controlador del error de carga de un módulo."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Microsoft-Windows-PrintService · 316 / 808"
search_ids: "316 808"
artifacts: ["evtx:print:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Distingue la incorporación de un controlador del error de carga de un módulo. Revisa la versión del fichero en disco y busca una carga posterior antes de afirmar que se inicializó.
