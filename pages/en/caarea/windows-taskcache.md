---
samples: ["registry:tasks:last_start"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-taskcache"
permalink: "/en/artifacts/caarea/windows-taskcache/"
title: "TaskCache · DynamicInfo"
description: "CAAREA keeps the scheduler’s recorded last start."
system: "Windows"
guide: "windows-scheduled-tasks-execution"
guide_ref: "windows-scheduled-tasks-execution"
source_path: "SOFTWARE · Schedule\\TaskCache\\Tasks\\{GUID}"
artifacts: ["registry:tasks:last_start"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/taskschd/registeredtask-lastruntime"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

CAAREA keeps the scheduler’s recorded last start. Compare it with the task history. A task that never ran can have a definition without a start row in CAAREA.
