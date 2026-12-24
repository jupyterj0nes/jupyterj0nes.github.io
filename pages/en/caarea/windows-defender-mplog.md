---
samples: ["defender:mplog:bm", "defender:mplog:process"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-defender-mplog"
permalink: "/en/artifacts/caarea/windows-defender-mplog/"
title: "Defender MPLog"
description: "Distinguish the requesting process from the object scanned."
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

Distinguish the requesting process from the object scanned. For a behavior report use the PID and block time, particularly when the file continued growing for days.
