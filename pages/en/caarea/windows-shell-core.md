---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-shell-core"
permalink: "/en/artifacts/caarea/windows-shell-core/"
title: "Shell-Core · Run / RunOnce"
description: "Event 9707 dates the command start."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Microsoft-Windows-Shell-Core/Operational"
artifacts: ["evtx:shell:9707", "evtx:shell:9708"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/docs/sources.md#windows"
reference: "CAAREA · Windows"
image: "/assets/images/social/caarea.png"
---

Event 9707 dates the command start. Match the user and text to the child of explorer.exe and check 9708. Inspect the registry value itself in Faramir.
