---
samples: ["evtx:powershell:4100", "evtx:powershell:4103", "evtx:powershell:4104", "evtx:powershell:53504"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-powershell-events"
permalink: "/es/artifacts/caarea/windows-powershell-events/"
title: "PowerShell Operational"
description: "Si el texto de 4104 llega dividido, ordena los fragmentos por MessageNumber dentro de ScriptBlockId."
system: "Windows"
guide: "windows-powershell-execution-logs"
guide_ref: "windows-powershell-execution-logs"
source_path: "Microsoft-Windows-PowerShell/Operational · PowerShellCore/Operational"
search_ids: "4100 4103 4104 53504"
artifacts: ["evtx:powershell:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_logging_windows"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Si el texto de 4104 llega dividido, ordena los fragmentos por MessageNumber dentro de ScriptBlockId. Comprueba cuántos faltan con MessageTotal. Un bloque puede contener ramas que nunca se ejecutaron.
