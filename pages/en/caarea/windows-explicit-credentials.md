---
samples: ["evtx:4648"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-explicit-credentials"
permalink: "/en/artifacts/caarea/windows-explicit-credentials/"
title: "Security 4648"
description: "Record the originating account and the supplied identity separately."
system: "Windows"
guide: "windows-other-execution-events"
guide_ref: "windows-other-execution-events"
source_path: "Security.evtx · ProcessName / TargetServerName"
artifacts: ["evtx:4648"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4648"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Record the originating account and the supplied identity separately. Verify a session against the destination logon record and time.
