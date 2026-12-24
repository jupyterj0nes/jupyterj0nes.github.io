---
samples: ["registry:tasks:last_start"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-taskcache"
permalink: "/es/artifacts/caarea/windows-taskcache/"
title: "TaskCache · DynamicInfo"
description: "CAAREA conserva el último inicio guardado por el planificador."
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

CAAREA conserva el último inicio guardado por el planificador. Compáralo con el historial de la tarea. Si nunca arrancó puede existir una definición sin fila de inicio en CAAREA.
