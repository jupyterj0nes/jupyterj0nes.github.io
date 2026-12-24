---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-task-security"
permalink: "/en/artifacts/caarea/windows-task-security/"
title: "Security 4698–4702"
description: "Distinguish creation from update."
system: "Windows"
guide: "windows-scheduled-tasks-execution"
guide_ref: "windows-scheduled-tasks-execution"
source_path: "Security.evtx · TaskName / TaskContent"
artifacts: ["evtx:4698", "evtx:4699", "evtx:4700", "evtx:4701", "evtx:4702"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4698"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Distinguish creation from update. XML embedded in the event can preserve an older version of the action after the current definition changes. Look for its trigger in TaskScheduler.
