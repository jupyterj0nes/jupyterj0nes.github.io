---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-scheduled-tasks"
permalink: "/es/artifacts/faramir/windows-scheduled-tasks/"
title: "Tareas programadas en TaskCache y XML"
description: "Dos filas con el mismo nombre pueden describir una tarea vista desde la caché y desde su XML. Empareja la ruta completa y el GUID antes de contar tareas."
system: "Windows"
source_path: "Schedule\\TaskCache · Windows\\System32\\Tasks"
technique: "scheduled_task"
action: "get-scheduled-tasks"
artifacts: ["windows:persistence:scheduled_task", "windows:persistence:scheduled_task__xml_"]
search_ids: "4698 4699 4702 TaskScheduler 106 140 141"
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1493"
external: "https://learn.microsoft.com/en-us/windows/win32/taskschd/task-scheduler-start-page"
reference: "Microsoft · Task Scheduler"
related: [{"name": "Suscripciones permanentes de WMI", "slug": "windows-wmi-subscriptions"}, {"name": "Trabajos y notificaciones de BITS", "slug": "windows-bits-jobs"}]
image: "/assets/images/social/faramir.png"
clip: "s406-tasks"
execution: "windows-scheduled-tasks-execution"
example: "faramir-public-evidence"
---

Dos filas con el mismo nombre pueden describir una tarea vista desde la caché y desde su XML. Empareja la ruta completa y el GUID antes de contar tareas.

## Qué contrastar

Compara el principal y las acciones. Busca después un inicio de acción en TaskScheduler y la creación del proceso correspondiente.
