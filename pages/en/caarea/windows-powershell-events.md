---
samples: ["evtx:powershell:4100", "evtx:powershell:4103", "evtx:powershell:4104", "evtx:powershell:53504"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-powershell-events"
permalink: "/en/artifacts/caarea/windows-powershell-events/"
title: "PowerShell Operational"
description: "Order split 4104 records by MessageNumber within each ScriptBlockId."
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

Order split 4104 records by MessageNumber within each ScriptBlockId. Compare the count with MessageTotal. A script block can contain branches that never ran.
