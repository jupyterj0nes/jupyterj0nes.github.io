---
layout: post
title: "Cuándo se ejecutó una tarea programada"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 150
lang: es
ref: windows-scheduled-tasks-execution
tags: [windows, scheduled-tasks, ejecucion, artefactos]
description: "Del evento 4698 a TaskScheduler y al último inicio conservado en TaskCache."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

Un 4698 a las 08:32 puede describir una tarea prevista para las 03:00 del día siguiente. Al reconstruir la secuencia separo la hora de registro, la del disparador y la de cada acción.

## Dos canales para una tarea

Primero busco el nombre completo en `Security.evtx`. El XML que viaja dentro del evento permite comparar versiones de la acción.

| Evento | Significado | Campos que importan |
|--------|-------------|---------------------|
| 4698 | Tarea creada | `TaskName`, `TaskContent` (el XML completo de la tarea) |
| 4699 | Tarea eliminada | `TaskName` |
| 4700 / 4701 | Tarea habilitada / deshabilitada | `TaskName` |
| 4702 | Tarea actualizada | `TaskName`, `TaskContentNew` |

Luego abro `Microsoft-Windows-TaskScheduler/Operational`. Una tarea puede estar registrada durante meses y ejecutar varias acciones en cada instancia.

| Evento | Significado |
|--------|-------------|
| 106 | Tarea registrada (con el usuario) |
| 140 / 141 / 142 | Tarea actualizada / eliminada / deshabilitada |
| 107 / 108 | Disparada por la programación / por un evento |
| 118 / 119 | Disparada en el arranque del sistema / en el inicio de sesión |
| 110 | Lanzada a mano por un usuario |
| 100 / 102 | Tarea iniciada / tarea completada |
| 129 | Proceso creado para la tarea: ruta del programa y su PID |
| 200 / 201 | Acción iniciada / acción completada, con el código de resultado |

## Último inicio y ejecuciones anteriores

En la grabación hay **34 filas `registry:tasks:last_start`**. Cada una recoge la última hora de inicio disponible en el TaskCache de la copia examinada. No las uso para calcular cuántas veces se ejecutó la tarea.

Si el registro conserva una hora y el canal ya ha rotado, busco el proceso en [Security 4688](/es/artifacts/windows-4688-process-creation/) o [Sysmon](/es/artifacts/windows-sysmon-execution/). Para tareas con varias acciones comparo el identificador de instancia y el resultado individual. Un 102 solo indica que la tarea terminó.

## Un XML, dos orígenes

CAAREA puede leer el XML incluido en un evento de registro. Para consultar las definiciones de `System32\Tasks` y su registro en TaskCache uso [Faramir](/es/tools/faramir-persistence/). Si una tarea se creó y nunca se lanzó, puedo encontrar su definición sin encontrar un último inicio.

**Referencias** · [4698](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4698) · [Task Scheduler](https://learn.microsoft.com/en-us/windows/win32/taskschd/registeredtask-lastruntime)
