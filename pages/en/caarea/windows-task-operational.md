---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-task-operational"
permalink: "/en/artifacts/caarea/windows-task-operational/"
title: "TaskScheduler Operational"
description: "For a task with multiple actions, join events by instance."
system: "Windows"
guide: "windows-scheduled-tasks-execution"
guide_ref: "windows-scheduled-tasks-execution"
source_path: "Microsoft-Windows-TaskScheduler/Operational"
search_ids: "100 102 106 107 108 110 118 119 129 140 141 142 200 201"
artifacts: ["evtx:taskscheduler:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/evtx.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/taskschd/registeredtask-lastruntime"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

For a task with multiple actions, join events by instance. Event 200 marks an action start. Check 201 and its result before reporting success.
