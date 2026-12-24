---
layout: post
title: "¿Llegó a arrancar el servicio?"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 140
lang: es
ref: windows-services-execution
tags: [windows, services, ejecucion, artefactos]
description: "Cómo distinguir una instalación de un arranque, una parada o un intento fallido en los registros de Windows."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

En el CSV de la demo conté **9 registros 7045 y 419 registros 7036**. Si usara el 7045 para contar arranques estaría midiendo otra cosa. Para reconstruir la vida del servicio empiezo por su nombre y ordeno los eventos de un solo equipo.

## Instalación, estado y errores

| Evento | Registro | Significado | Campos que importan |
|--------|----------|-------------|---------------------|
| 7045 | System | Se instaló un servicio | `ServiceName`, `ImagePath`, `ServiceType`, `StartType`, `AccountName` |
| 4697 | Security | Se instaló un servicio | `ServiceName`, `ServiceFileName`, `ServiceAccount`, y el **subject**: la cuenta que lo instaló |
| 7036 | System | Un servicio pasó al estado running o stopped | Nombre del servicio, estado |
| 7034 | System | Un servicio terminó de forma inesperada | Nombre del servicio, número de veces |
| 7031 | System | Un servicio terminó de forma inesperada, y la acción de recuperación aplicada | Nombre del servicio, contador, acción |
| 7000 | System | Un servicio no pudo arrancar | Nombre del servicio, error |
| 7009 | System | Un servicio no respondió a la orden de arranque antes del tiempo límite | Nombre del servicio, tiempo límite en ms |
| 7040 | System | Cambió el tipo de inicio de un servicio | Nombre del servicio, tipo anterior y nuevo |

En `System.evtx`, el 7045 conserva la ruta de imagen y la cuenta configurada. Si también tengo el 4697 de `Security.evtx`, compruebo el sujeto que realizó el alta. Pueden ser cuentas distintas.

## Dos eventos del mismo alta

En el conjunto público EVTX-to-MITRE-Attack aparecen estas dos observaciones de `BTOBTO` el 13 de diciembre de 2021. Omito la línea de comandos para centrarme en las cuentas.

| UTC | Fuente | Campo útil |
|---|---|---|
| 12:55:45.250084 | 7045 | Cuenta del servicio · LocalSystem |
| 12:55:45.250905 | 4697 | Sujeto del alta · OFFSEC\admmig |

Solo hay 821 microsegundos de diferencia. El nombre coincide. Antes de anotar dos instalaciones compruebo la ruta y el equipo. Para sostener que arrancó busco un 7036 con estado de ejecución o la creación del proceso correspondiente. Si el primer resultado es un 7009, reviso el tiempo de espera y los posibles reintentos.

## Dónde miro la configuración

CAAREA lee estos eventos. Para ver qué quedó en `SYSTEM\ControlSet…\Services` abro [Faramir](/es/tools/faramir-persistence/). El estado actual del registro puede ser posterior al intervalo que investigo. Comparo la ruta con la del alta original y dejo constancia de cualquier cambio.

**Referencias** · [4697](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4697)
