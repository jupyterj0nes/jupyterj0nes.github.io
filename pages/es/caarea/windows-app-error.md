---
samples: ["evtx:1001"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-app-error"
permalink: "/es/artifacts/caarea/windows-app-error/"
title: "Application Error · 1000 / 1001"
description: "Relaciona el fallo con el informe por identificador, nombre de aplicación y tiempo."
system: "Windows"
guide: "windows-wer-crash-reports"
guide_ref: "windows-wer-crash-reports"
source_path: "Application.evtx · Application Error / Windows Error Reporting"
artifacts: ["evtx:1000", "evtx:1001"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/wer/windows-error-reporting"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Relaciona el fallo con el informe por identificador, nombre de aplicación y tiempo. Un informe puede generarse después del fallo. Anota ambos tiempos si difieren.
