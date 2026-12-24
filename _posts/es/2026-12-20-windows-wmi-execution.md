---
layout: post
title: "WMI, del registro del consumidor a la actividad observada"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 160
lang: es
ref: windows-wmi-execution
tags: [windows, wmi, ejecucion, artefactos]
description: "Cómo correlacionar WMI-Activity y Sysmon sin confundir el alta de una suscripción con su activación."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

En la muestra pública del vídeo hay dos eventos Sysmon 19 y dos eventos 21. Si cuento esos cuatro registros como ejecuciones ya he introducido un error antes de abrir el árbol de procesos.

## Qué canal responde a cada pregunta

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

En **WMI-Activity/Operational**, el campo `ClientProcessId` pertenece al cliente de la operación. Lo resuelvo sobre el equipo indicado y dentro del mismo arranque. Un 5858 merece una lectura del código de resultado. Puede tratarse de una consulta fallida.

## Seguir el enlace

En **Sysmon/Operational** agrupo los eventos 19, 20 y 21 por ámbito, filtro y consumidor. La hora del enlace describe la suscripción. Para saber si produjo actividad compruebo qué acción tenía asociada y busco la huella de esa acción más adelante.

Si la acción debía lanzar un programa, comparo el [evento de creación de proceso](/es/artifacts/windows-sysmon-execution/) con la hora y el contexto del proveedor. Una coincidencia de nombre por sí sola puede mezclar clientes distintos.

## Si ya no quedan eventos

El repositorio `Windows\System32\wbem\Repository\OBJECTS.DATA` se analiza con [Faramir](/es/tools/faramir-persistence/). Comparo la suscripción conservada con los eventos históricos. Un objeto presente en una copia posterior no permite fechar por sí solo cada activación.

**Referencias** · [WMI](https://learn.microsoft.com/en-us/windows/win32/wmisdk/monitoring-events) · [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon)
