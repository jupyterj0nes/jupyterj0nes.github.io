---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-defender-detection"
permalink: "/es/artifacts/caarea/windows-defender-detection/"
title: "Defender MPDetection"
description: "Localiza la ruta del objeto y la hora de detección."
system: "Windows"
guide: "windows-defender-execution-traces"
guide_ref: "windows-defender-execution-traces"
source_path: "Windows Defender\\Support\\MPDetection-*.log"
artifacts: ["defender:detection"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/mplog.rs"
external: "https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Localiza la ruta del objeto y la hora de detección. Contrasta el identificador con el canal Operational antes de contar varias detecciones del mismo objeto. Un análisis a demanda puede descubrir ficheros antiguos.
