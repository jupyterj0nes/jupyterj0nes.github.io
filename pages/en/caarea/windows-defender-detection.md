---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-defender-detection"
permalink: "/en/artifacts/caarea/windows-defender-detection/"
title: "Defender MPDetection"
description: "Recover the object path and detection time."
system: "Windows"
guide: "windows-defender-execution-traces"
guide_ref: "windows-defender-execution-traces"
source_path: "Windows Defender\\Support\\MPDetection-*.log"
artifacts: ["defender:detection"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/mplog.rs"
external: "https://learn.microsoft.com/en-us/defender-endpoint/troubleshoot-microsoft-defender-antivirus"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Recover the object path and detection time. Match the identifier against Operational before counting repeated detections. An on-demand scan can find files that have been present for months.
