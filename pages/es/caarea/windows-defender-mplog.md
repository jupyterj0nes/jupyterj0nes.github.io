---
samples: ["defender:mplog:bm", "defender:mplog:process"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-defender-mplog"
permalink: "/es/artifacts/caarea/windows-defender-mplog/"
title: "Defender MPLog"
description: "Distingue el proceso que solicita el análisis del objeto analizado."
system: "Windows"
guide: "windows-defender-execution-traces"
guide_ref: "windows-defender-execution-traces"
source_path: "Windows Defender\\Support\\MPLog-*.log"
artifacts: ["defender:mplog:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/mplog.rs"
external: "https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Distingue el proceso que solicita el análisis del objeto analizado. En un bloque de comportamiento revisa el PID y la hora del bloque, en especial si el fichero siguió creciendo durante días.
