---
layout: post
title: "Tareas programadas como ejecución: 4698, el registro TaskScheduler, TaskCache y el XML de la tarea"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 150
lang: es
ref: windows-scheduled-tasks-execution
tags: [windows, scheduled-tasks, ejecucion, artefactos]
description: "Página de referencia de las tareas programadas como artefacto de ejecución: Security 4698-4702, el registro TaskScheduler Operational, las claves TaskCache del registro y los ficheros XML de las tareas, y cómo escribe caarea cada fuente."
comments: true
---

Una tarea programada es una definición que ordena al servicio Task Scheduler ejecutar un programa cuando se cumple un disparador: una hora, un inicio de sesión, un arranque, un evento. Los atacantes usan tareas para ejecutar un comando una vez en un equipo remoto y para volver a ejecutarlo tras cada reinicio. Cuatro fuentes describen una tarea. Entre todas responden: **qué tarea existió, qué ejecuta, quién la creó y si llegó a ejecutarse**.

## Dónde está

| Fuente | Ubicación | Existe cuando |
|--------|-----------|---------------|
| Security 4698-4702 | `Security.evtx` | La subcategoría de auditoría **Audit Other Object Access Events** está en Success |
| `Microsoft-Windows-TaskScheduler/Operational` | `Microsoft-Windows-TaskScheduler%4Operational.evtx` | El canal está habilitado. Si está deshabilitado, no existe ninguno de sus eventos |
| Registro TaskCache | `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Schedule\TaskCache` (fichero `C:\Windows\System32\config\SOFTWARE`) | Siempre, mientras la tarea exista |
| XML de la tarea | `C:\Windows\System32\Tasks\<ruta de la tarea>` (sin extensión) | Siempre, mientras la tarea exista |

## Qué registra

Registro Security. El subject es la cuenta que hizo el cambio:

| Evento | Significado | Campos que importan |
|--------|-------------|---------------------|
| 4698 | Tarea creada | `TaskName`, `TaskContent` (el XML completo de la tarea) |
| 4699 | Tarea eliminada | `TaskName` |
| 4700 / 4701 | Tarea habilitada / deshabilitada | `TaskName` |
| 4702 | Tarea actualizada | `TaskName`, `TaskContentNew` |

Registro TaskScheduler Operational:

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

Registro y fichero:

- **`TaskCache\Tree\<ruta de la tarea>`** tiene una clave por tarea, con el `Id` (un GUID) y el valor `SD` (el descriptor de seguridad).
- **`TaskCache\Tasks\{GUID}`** guarda `Path`, `Actions` (binario), `Triggers`, `Author` y `DynamicInfo`, con la fecha de registro y la del último inicio.
- **El fichero XML** guarda la misma definición en texto: `Author`, `Date`, el principal (`UserId`, `RunLevel`), los disparadores y cada acción (`Exec` con `Command` y `Arguments`, o `ComHandler` con un `ClassId`).

## Qué se puede afirmar y qué no

Se puede afirmar:

- Que se creó una tarea, con qué cuenta, y su comando exacto (el 4698 incluye el XML, así que el comando sobrevive al borrado de la tarea).
- Que se lanzó el programa de la tarea, con su PID (129), y cómo terminó la acción (201).
- La última vez que se inició una tarea que todavía existe (`DynamicInfo`).

No se puede afirmar:

- **Que una tarea se ejecutó** porque se creó. Creación y ejecución son eventos distintos. Hay que buscar el 129, el 200 o el 201, la fecha de último inicio en el registro, o un evento de creación de procesos.
- **Todas las ejecuciones** a partir del registro. `DynamicInfo` solo conserva el último inicio.
- **Cuándo se creó la tarea** por la fecha del fichero XML. La fecha de modificación del fichero es la de su último cambio. El `Date` de dentro del XML va en hora local y lo escribe quien define la tarea.
- **Que no existió ninguna tarea** porque falten el fichero y las claves. Al eliminar una tarea se borran ambos. El 4699 y el 141 siguen en los registros de eventos.

Una técnica que conviene conocer: si se elimina el valor `SD` de la clave de la tarea bajo `Tree`, la tarea deja de aparecer en `schtasks /query` y en la consola del Programador de tareas. La definición sigue en el registro. Microsoft lo documentó en su análisis del malware Tarrask. Hay que leer directamente el registro y la carpeta de XML, sin fiarse de la salida de las herramientas en vivo.

Las herramientas que ejecutan un único comando en remoto mediante una tarea dejan una pareja: un 4698 y un 4699 del mismo nombre de tarea, separados por menos de un segundo, con un nombre aleatorio y un comando que redirige su salida a un fichero.

## Ejemplo comentado

Filas reales de las colecciones públicas EVTX-ATTACK-SAMPLES y EVTX-to-MITRE-Attack, tal como las escribe caarea. Columnas mostradas: `timestamp`, `artifact`, `processname`, `subject_username`, `commandline`.

| timestamp | artifact | processname | subject_username | commandline |
|-----------|----------|-------------|------------------|-------------|
| `2019-03-19T00:02:04.319945Z` | `evtx:4698` | `\CYAlyNSS` | `EXAMPLE\Administrator` | `cmd.exe /C tasklist > %windir%\Temp\CYAlyNSS.tmp 2>&1` |
| `2019-03-19T00:02:04.351252Z` | `evtx:4699` | `\CYAlyNSS` | `EXAMPLE\Administrator` | `Scheduled task deleted: \CYAlyNSS -> cmd.exe /C tasklist > %windir%\Temp\CYAlyNSS.tmp 2>&1` |
| `2021-04-21T13:30:00.589460Z` | `evtx:4698` | `\eviltask` | `OFFSEC\admmig` | `C:\tools\shell.cmd` |

- Filas 1 y 2: la tarea vive 31 milisegundos. El comando ejecuta `tasklist` y escribe el resultado en un fichero con el nombre de la tarea. Es el patrón de comando único en remoto.
- Fila 3: una tarea que se queda. `commandline` es el comando que caarea ha extraído del XML que viene dentro del evento.

El registro Operational de una ejecución, con valores inventados (equipo `WS01`, usuario `alice`):

| timestamp | artifact | processname | pid | commandline |
|-----------|----------|-------------|-----|-------------|
| `2026-03-10T10:02:11.104000Z` | `evtx:taskscheduler:106` | `\Updater` | 0 | `Scheduled task registered: \Updater` |
| `2026-03-10T10:05:00.031000Z` | `evtx:taskscheduler:129` | `C:\ProgramData\upd.exe` | 5120 | `Task: \Updater` |
| `2026-03-10T10:05:02.880000Z` | `evtx:taskscheduler:201` | `C:\ProgramData\upd.exe` | 1432 | `Task action completed: \Updater (result 0)` |

La fila 2 es la ejecución: programa y PID 5120. En las filas 200 y 201 la columna `pid` es el campo `EnginePID` del evento, así que el PID del programa hay que tomarlo de la fila 129.

## Cómo lo lee caarea

Valores de `artifact`: `evtx:4698`, `evtx:4699`, `evtx:4700`, `evtx:4701`, `evtx:4702`; `evtx:taskscheduler:<id>` para 100, 102, 106, 107, 108, 110, 118, 119, 129, 140, 141, 142, 200 y 201; `registry:tasks:registered`, `registry:tasks:last_start`; `task:xml`.

- 4698: `processname` es el nombre de la tarea y `commandline` es el primer comando del XML con sus argumentos. Del 4699 al 4702 se escribe `Scheduled task <deleted|enabled|disabled|updated>: <nombre>`, seguido de `-> <comando>` cuando el evento trae el XML.
- `registry:tasks:registered` y `registry:tasks:last_start`: una fila por cada fecha de `DynamicInfo`. `processname` es el primer programa de la tarea y `commandline` es `Task: <ruta>, Actions: <todos los comandos>`.
- `task:xml`: una fila por acción. La fecha es la de modificación del fichero. `subject_username` es el autor, `target_username` es el principal, y `commandline` lleva el nombre de la tarea, la acción, los disparadores, el `Date` del XML marcado como hora local, el nivel de ejecución y `DISABLED` si la tarea está deshabilitada.
- En todas estas filas `parentprocessname` es una etiqueta fija (`Task Scheduler`, `taskeng.exe` o `schtasks.exe`). No es un padre leído de la evidencia.

```bash
caarea -d <carpeta> -o timeline.csv --hunt
```

Más en [caarea: qué se ejecutó en esa máquina](/es/tools/caarea-execution/).

## Referencia rápida

| Elemento | Valor |
|----------|-------|
| Creación / borrado / cambio | Security 4698 / 4699 / 4702 (requiere directiva de auditoría); Operational 106 / 141 / 140 |
| Ejecución | Operational 129 (programa y PID), 200, 201 |
| Comando de una tarea borrada | `TaskContent` del 4698 |
| Registro | `SOFTWARE\Microsoft\Windows NT\CurrentVersion\Schedule\TaskCache\Tree` y `\Tasks` |
| Ficheros | `C:\Windows\System32\Tasks\` |
| Solo la última ejecución | `DynamicInfo` en el registro |
| `artifact` en caarea | `evtx:4698` a `evtx:4702`, `evtx:taskscheduler:<id>`, `registry:tasks:registered`, `registry:tasks:last_start`, `task:xml` |
