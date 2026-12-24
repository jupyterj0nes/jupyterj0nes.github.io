---
samples: ["evtx:400", "evtx:403", "evtx:600", "evtx:800"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-powershell-engine"
permalink: "/en/artifacts/caarea/windows-powershell-engine/"
title: "Windows PowerShell · Engine"
description: "Inspect HostApplication before inferring an interactive session."
system: "Windows"
guide: "windows-powershell-execution-logs"
guide_ref: "windows-powershell-execution-logs"
source_path: "Windows PowerShell.evtx"
artifacts: ["evtx:400", "evtx:403", "evtx:600", "evtx:800"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_logging_windows"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Inspect HostApplication before inferring an interactive session. Another program can host the engine without opening the usual console. Compare engine start and stop with the host PID.
