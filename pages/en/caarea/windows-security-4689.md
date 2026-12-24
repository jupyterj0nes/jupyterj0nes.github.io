---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-security-4689"
permalink: "/en/artifacts/caarea/windows-security-4689/"
title: "Security 4689"
description: "Find the latest compatible start in the same boot."
system: "Windows"
guide: "windows-4688-process-creation"
guide_ref: "windows-4688-process-creation"
source_path: "Security.evtx · ProcessId / Status"
artifacts: ["evtx:4689"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4689"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Find the latest compatible start in the same boot. When a PID is reused, joining an exit to the first match can artificially extend the process lifetime.
