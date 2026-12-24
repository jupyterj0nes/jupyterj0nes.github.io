---
samples: ["evtx:sysmon:19", "evtx:sysmon:20", "evtx:sysmon:21"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-sysmon-wmi"
permalink: "/es/artifacts/caarea/windows-sysmon-wmi/"
title: "Sysmon WMI · 19–21"
description: "Relaciona filtro, consumidor y enlace por sus nombres y ámbito."
system: "Windows"
guide: "windows-wmi-execution"
guide_ref: "windows-wmi-execution"
source_path: "Sysmon/Operational · Filter / Consumer / Binding"
artifacts: ["evtx:sysmon:19", "evtx:sysmon:20", "evtx:sysmon:21"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Relaciona filtro, consumidor y enlace por sus nombres y ámbito. Para fechar la actividad posterior busca la acción observada cuando se cumplió la condición. La fecha del enlace solo documenta el registro.
