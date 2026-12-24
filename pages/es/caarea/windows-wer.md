---
samples: ["wer"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-wer"
permalink: "/es/artifacts/caarea/windows-wer/"
title: "Windows Error Reporting"
description: "Busca AppPath, tipo de evento y módulo implicado."
system: "Windows"
guide: "windows-wer-crash-reports"
guide_ref: "windows-wer-crash-reports"
source_path: "ReportArchive / ReportQueue · Report.wer"
artifacts: ["wer"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/wer.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/wer/windows-error-reporting"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Busca AppPath, tipo de evento y módulo implicado. Comprueba si hay dos copias del mismo informe en las carpetas de cola y archivo. Cita la hora del incidente si se conserva.
