---
samples: ["evtx:defender:5007"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-defender-events"
permalink: "/en/artifacts/caarea/windows-defender-events/"
title: "Defender Operational"
description: "Separate detection from response."
system: "Windows"
guide: "windows-defender-execution-traces"
guide_ref: "windows-defender-execution-traces"
source_path: "Microsoft-Windows-Windows Defender/Operational"
search_ids: "1006 1007 1008 1015 1116 1117 1118 1119 5001 5007"
artifacts: ["evtx:defender:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Separate detection from response. Join 1116 and 1117 by identifier and time. Event 5007 records a configuration change and can appear during routine updates.
