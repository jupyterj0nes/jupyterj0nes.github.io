---
samples: ["evtx:sysmon:19", "evtx:sysmon:20", "evtx:sysmon:21"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-sysmon-wmi"
permalink: "/en/artifacts/caarea/windows-sysmon-wmi/"
title: "Sysmon WMI · 19–21"
description: "Join filter, consumer and binding by name and scope."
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

Join filter, consumer and binding by name and scope. To date subsequent activity look for the observed action when the condition was met. The binding time documents registration only.
