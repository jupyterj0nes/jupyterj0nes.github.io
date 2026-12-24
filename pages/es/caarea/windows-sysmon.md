---
samples: ["evtx:sysmon:1", "evtx:sysmon:10", "evtx:sysmon:11", "evtx:sysmon:19", "evtx:sysmon:20", "evtx:sysmon:21", "evtx:sysmon:3", "evtx:sysmon:5", "evtx:sysmon:7"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-sysmon"
permalink: "/es/artifacts/caarea/windows-sysmon/"
title: "Sysmon Operational"
description: "En la demo, los tres cmd.exe tienen PID distintos y el mismo PowerShell como padre."
system: "Windows"
guide: "windows-sysmon-execution"
guide_ref: "windows-sysmon-execution"
source_path: "Microsoft-Windows-Sysmon/Operational"
search_ids: "1 2 3 5 6 7 8 10 11 15 17 19 20 21 22 23 25 26 27 28 29"
artifacts: ["evtx:sysmon:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

En la demo, los tres cmd.exe tienen PID distintos y el mismo PowerShell como padre. Comprueba los campos ProcessGuid y ParentProcessGuid del evento 1 original. Un evento 11 describe una escritura de fichero.
