---
samples: ["evtx:4688"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-security-4688"
permalink: "/en/artifacts/caarea/windows-security-4688/"
title: "Security 4688"
description: "Convert both PIDs to the same base before comparing them with Sysmon."
system: "Windows"
guide: "windows-4688-process-creation"
guide_ref: "windows-4688-process-creation"
source_path: "Security.evtx · NewProcessId / ProcessId"
artifacts: ["evtx:4688"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4688"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Convert both PIDs to the same base before comparing them with Sysmon. Check audit policy when the command line is empty. The blank field alone cannot rule out arguments.
