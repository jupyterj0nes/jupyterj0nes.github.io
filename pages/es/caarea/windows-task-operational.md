---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-task-operational"
permalink: "/es/artifacts/caarea/windows-task-operational/"
title: "TaskScheduler Operational"
description: "En una tarea con varias acciones enlaza los eventos por instancia."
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

En una tarea con varias acciones enlaza los eventos por instancia. El 200 indica el comienzo de una acción. Comprueba el 201 y su resultado antes de atribuirle éxito.
