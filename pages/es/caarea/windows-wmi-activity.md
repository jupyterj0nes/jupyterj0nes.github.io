---
samples: ["evtx:wmi:5857", "evtx:wmi:5858", "evtx:wmi:5859", "evtx:wmi:5861"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-wmi-activity"
permalink: "/es/artifacts/caarea/windows-wmi-activity/"
title: "WMI-Activity Operational"
description: "Busca el ClientProcessId y resuélvelo en su equipo y franja temporal."
system: "Windows"
guide: "windows-wmi-execution"
guide_ref: "windows-wmi-execution"
source_path: "Microsoft-Windows-WMI-Activity/Operational"
search_ids: "5857 5858 5859 5860 5861"
artifacts: ["evtx:wmi:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/wmisdk/monitoring-events"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Busca el ClientProcessId y resuélvelo en su equipo y franja temporal. Comprueba el resultado de la operación. Una consulta con error sigue dejando actividad en WMI.
