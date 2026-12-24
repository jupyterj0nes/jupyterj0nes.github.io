---
samples: ["evtx:mssql:15457"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-sql"
permalink: "/es/artifacts/caarea/windows-sql/"
title: "MSSQL · 15457"
description: "Conserva los valores anterior y nuevo de la opción junto con la hora."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Application.evtx · MSSQL"
artifacts: ["evtx:mssql:15457"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Conserva los valores anterior y nuevo de la opción junto con la hora. Un cambio de configuración requiere otra evidencia para atribuir un proceso al servicio SQL.
