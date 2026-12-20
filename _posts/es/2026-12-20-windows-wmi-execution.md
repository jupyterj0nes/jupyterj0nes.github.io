---
layout: post
title: "WMI como ejecución: WMI-Activity 5857-5861, Sysmon 19-21 y el repositorio"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 160
lang: es
ref: windows-wmi-execution
tags: [windows, wmi, ejecucion, artefactos]
description: "Página de referencia de WMI como artefacto de ejecución: los eventos de WMI-Activity Operational, los eventos 19, 20 y 21 de Sysmon, el repositorio OBJECTS.DATA, y el filtro, el consumidor y el enlace que forman una suscripción permanente."
comments: true
---

WMI ejecuta código de dos maneras. Un cliente puede pedirle que cree un proceso, en local o en un equipo remoto (`Win32_Process.Create`). Un administrador puede además registrar una **suscripción permanente de eventos**: a partir de ahí WMI ejecuta un comando o un script cada vez que ocurre el evento elegido, y la suscripción sobrevive a los reinicios. Las fuentes de esta página responden: **si se usó WMI para ejecutar algo en este equipo y si hay una suscripción que lo volverá a ejecutar**.

## Dónde está

| Fuente | Ubicación | Existe cuando |
|--------|-----------|---------------|
| `Microsoft-Windows-WMI-Activity/Operational` | `C:\Windows\System32\winevt\Logs\Microsoft-Windows-WMI-Activity%4Operational.evtx` | El canal está habilitado |
| Sysmon 19, 20, 21 | `Microsoft-Windows-Sysmon%4Operational.evtx` | Sysmon está instalado y su configuración incluye los eventos WMI |
| Repositorio WMI | `C:\Windows\System32\wbem\Repository\OBJECTS.DATA` | Siempre |

## Cómo funciona una suscripción permanente

Tiene tres objetos, normalmente en el espacio de nombres `root\subscription`:

1. **`__EventFilter`**: una consulta WQL que define el evento. Ejemplo: `SELECT * FROM Win32_ProcessStartTrace WHERE ProcessName='notepad.exe'`.
2. **Un consumidor**: qué se ejecuta. `CommandLineEventConsumer` ejecuta una línea de comandos (`CommandLineTemplate`). `ActiveScriptEventConsumer` ejecuta un texto en VBScript o JScript (`ScriptText`).
3. **`__FilterToConsumerBinding`**: el enlace entre un filtro y un consumidor. Sin el enlace no se ejecuta nada.

Crearlos exige permisos de administrador. El comando de un `CommandLineEventConsumer` lo arranca `WmiPrvSE.exe`; el script de un `ActiveScriptEventConsumer` corre dentro de `scrcons.exe`. Los tres objetos se guardan en el repositorio, por eso siguen ahí después de un reinicio.

Un proceso creado con `Win32_Process.Create` también es hijo de `WmiPrvSE.exe`.

## Qué registra

| Evento | Registro | Significado | Campos que importan |
|--------|----------|-------------|---------------------|
| 5857 | WMI-Activity | Se cargó un proveedor | `ProviderName`, `ProviderPath` (la DLL), `HostProcess`, `ProcessID` |
| 5858 | WMI-Activity | Una operación terminó con error | `Operation` (la consulta), `ClientMachine`, `User`, `ClientProcessId`, `ResultCode` |
| 5859 | WMI-Activity | Se activó una suscripción de eventos | Espacio de nombres, consulta |
| 5860 | WMI-Activity | Se registró un consumidor temporal de eventos | Espacio de nombres, consulta, `User`, PID del cliente |
| 5861 | WMI-Activity | Se enlazó un consumidor permanente con un filtro | `Namespace`, `ESS` (el filtro), `CONSUMER`, `PossibleCause` (texto completo de filtro, consumidor y enlace) |
| 19 | Sysmon | Filtro de eventos creado, modificado o eliminado | `Operation`, `User`, `EventNamespace`, `Name`, `Query` |
| 20 | Sysmon | Consumidor creado, modificado o eliminado | `Operation`, `User`, `Name`, `Type`, `Destination` (lo que ejecuta) |
| 21 | Sysmon | Filtro enlazado con consumidor | `Operation`, `User`, `Consumer`, `Filter` |

## Qué se puede afirmar y qué no

Se puede afirmar:

- Que se registró una suscripción permanente, con su consulta y el comando o script que ejecuta (5861, Sysmon 19-21, repositorio).
- Qué cuenta la registró (Sysmon 19-21).
- Que una suscripción presente en el repositorio está, o estuvo, configurada en este equipo.

No se puede afirmar:

- **Que el consumidor se disparó.** Estas fuentes describen el registro. Para la ejecución hay que buscar eventos de creación de procesos cuyo padre sea `WmiPrvSE.exe`, o el arranque de `scrcons.exe`.
- **Que no se hizo una consulta WMI** porque no haya 5858. El 5858 se escribe para las operaciones que fallaron.
- **Que una suscripción es maliciosa por existir.** Una instalación normal de Windows trae una: el filtro `SCM Event Log Filter` enlazado con el consumidor `SCM Event Log Consumer`.
- **La fecha exacta de un objeto del repositorio.** El repositorio no es un registro de eventos. Más abajo se explica cómo lo fecha caarea.

Eliminar la suscripción quita sus objetos del repositorio en uso. Sysmon registra el borrado (`Operation` = `Deleted`). El 5861 que se escribió al registrarla sigue en el registro de eventos.

Retención: los dos canales sobrescriben sus eventos más antiguos al llenarse. Borrar cualquiera de ellos deja el evento 104 en el registro System.

## Ejemplo comentado

Filas reales de la colección pública EVTX-ATTACK-SAMPLES, tal como las escribe caarea. Columnas mostradas: `timestamp`, `artifact`, `processname`, `commandline`. En las cuatro filas, `subject_username` es `IEWIN7\IEUser`.

| timestamp | artifact | processname | commandline |
|-----------|----------|-------------|-------------|
| `2019-05-11T17:58:23.340659Z` | `evtx:sysmon:20` | `c:\Windows\System32\cmd.exe` | `WMI event consumer Created (Command Line): BotConsumer23 runs c:\Windows\System32\cmd.exe` |
| `2019-05-11T17:58:23.418784Z` | `evtx:sysmon:21` | `CommandLineEventConsumer.Name=\"BotConsumer23\` | `WMI filter bound to consumer (Created): __EventFilter.Name=\"BotFilter82\ -> CommandLineEventConsumer.Name=\"BotConsumer23\` |
| `2019-05-11T17:58:39.746909Z` | `evtx:sysmon:19` | `BotFilter82` | `WMI event filter Created: SELECT * FROM __InstanceModificationEvent WITHIN 10 WHERE TargetInstance ISA 'Win32_PerfFormattedData_PerfOS_System' in root\cimv2` |
| `2019-05-11T17:58:54.981284Z` | `evtx:sysmon:19` | `BotFilter82` | `WMI event filter Deleted: SELECT * FROM __InstanceModificationEvent WITHIN 10 WHERE TargetInstance ISA 'Win32_PerfFormattedData_PerfOS_System' in root\cimv2` |

- La fila 1 es el consumidor: ejecuta `cmd.exe`. En la fila de un consumidor de línea de comandos, `processname` es el programa que ejecuta el consumidor.
- La fila 2 es el enlace entre `BotFilter82` y `BotConsumer23`.
- La fila 3 es el filtro. La consulta sondea un objeto de rendimiento cada 10 segundos (`WITHIN 10`), así que el consumidor se ejecuta una y otra vez.
- Fila 4: el filtro se elimina 15 segundos después de crearse. La muestra tiene también las filas `Deleted` del consumidor y del enlace.

Las filas demuestran el registro por parte de `IEWIN7\IEUser`. No muestran a `cmd.exe` ejecutándose: para eso hacen falta filas de creación de procesos con `WmiPrvSE.exe` como padre.

## Cómo lo lee caarea

Valores de `artifact`: `evtx:wmi:5857`, `evtx:wmi:5858`, `evtx:wmi:5859`, `evtx:wmi:5860`, `evtx:wmi:5861`; `evtx:sysmon:19`, `evtx:sysmon:20`, `evtx:sysmon:21`; y del repositorio, `wmi:event_filter`, `wmi:commandline_consumer`, `wmi:script_consumer`, `wmi:binding`.

- 5857: `processname` es la DLL del proveedor y `parentprocessname` es el proceso que lo aloja.
- 5858: `processname` es el texto `WMI query`, `commandline` es la operación con su código de resultado, `pid` es el PID del cliente y `parentprocessname` lleva el equipo cliente.
- 5861: `processname` es el consumidor y `commandline` es el texto completo de la suscripción.
- Repositorio: caarea busca en `OBJECTS.DATA` los cuatro nombres de clase en las páginas en bruto, así que también encuentra una instancia eliminada que siga en espacio de página sin usar. Por eso una fila `wmi:*` no dice si la suscripción sigue activa. La fecha de la fila es la marca del registro de la instancia, que es el arranque del servicio WMI anterior a la escritura del objeto: el objeto se escribió **después** de esa fecha. Si no se localiza la cabecera del registro, la fila toma la fecha del fichero, y `commandline` indica cuál de las dos es. Estas filas no llevan usuario.

```bash
caarea -d <carpeta> -o timeline.csv --hunt
```

Con `--hunt`, la regla `GEN-WMI-EXEC` marca las filas de creación de procesos en las que `WmiPrvSE.exe` lanzó un intérprete de comandos. Más en [caarea: qué se ejecutó en esa máquina](/es/tools/caarea-execution/).

## Referencia rápida

| Elemento | Valor |
|----------|-------|
| Suscripción registrada | WMI-Activity 5861; Sysmon 19 (filtro), 20 (consumidor), 21 (enlace) |
| Se guarda en | `C:\Windows\System32\wbem\Repository\OBJECTS.DATA` |
| Tres objetos | `__EventFilter`, consumidor, `__FilterToConsumerBinding` |
| Consumidores que ejecutan código | `CommandLineEventConsumer`, `ActiveScriptEventConsumer` |
| La ejecución en sí | Creación de procesos con padre `WmiPrvSE.exe`; arranque de `scrcons.exe` |
| Suscripción de serie | `SCM Event Log Filter` / `SCM Event Log Consumer` |
| `artifact` en caarea | `evtx:wmi:<id>`, `evtx:sysmon:19` a `:21`, `wmi:event_filter`, `wmi:commandline_consumer`, `wmi:script_consumer`, `wmi:binding` |
