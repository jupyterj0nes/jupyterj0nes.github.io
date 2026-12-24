---
samples: ["evtx:7045"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-service-install"
permalink: "/en/artifacts/caarea/windows-service-install/"
title: "Service Control Manager · 7045 / 4697"
description: "Group by host and service name."
system: "Windows"
guide: "windows-services-execution"
guide_ref: "windows-services-execution"
source_path: "System.evtx · Security.evtx"
artifacts: ["evtx:7045", "evtx:4697"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4697"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Group by host and service name. One installation can produce both events. Distinguish the installer account from the service account and look for a later state change.
