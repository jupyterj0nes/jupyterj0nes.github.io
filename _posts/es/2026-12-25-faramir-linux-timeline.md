---
layout: post
title: "Cron y systemd en Faramir. Cuatro filas a las 09:10"
short: "Cron y systemd en Faramir. Cuatro filas a las 09:10"
date: 2026-12-25 01:24:00 +0100
category: tools
section: faramir
order: 24
lang: es
ref: tool-faramir-linux-timeline
tags: [faramir, dfir, linux, cron, systemd, timeline]
description: "Un CSV de prueba para distinguir la hora del fichero, la hora programada y la evidencia de ejecución."
comments: true
image: /assets/images/social/faramir.png
---
Abre [este CSV de cuatro filas](/assets/data/faramir/sample.csv) en Faramir y selecciona la última. La columna de tiempo marca las **09:10 UTC**. En el detalle del temporizador se lee **04:10**. ¿Cuál de las dos pondrías en el informe como hora de ejecución?

[![Timeline de Faramir con cuatro filas a las 09:10 y el temporizador inventory.timer seleccionado](/assets/images/faramir/timer.png)](/assets/images/faramir/timer.png)

Ninguna de las dos. Preparé cuatro ficheros de prueba, les asigné la misma fecha de modificación y los procesé con Faramir. El CSV es la salida de esa lectura. Ningún planificador ha ejecutado esos ficheros en el ejercicio.

## Qué aporta cada fila

| Fuente | Qué aparece en el CSV |
|---|---|
| [Directorio periódico](/es/artifacts/faramir/linux-cron-periodic/) | `healthcheck` está en `/etc/cron.daily/`. El nombre del directorio explica la etiqueta. |
| [Cron del sistema](/es/artifacts/faramir/linux-cron-system-job/) | `/etc/cron.d/inventory` contiene una entrada para root. El campo `commandline` recoge `/usr/bin/true`. |
| [Servicio](/es/artifacts/faramir/linux-systemd-service/) | `inventory.service` referencia el mismo programa. Su origen es otro fichero. |
| [Temporizador](/es/artifacts/faramir/linux-systemd-timer/) | `inventory.timer` apunta a `inventory.service`. El calendario de esa unidad incluye las 04:10. |

Si agrupas por `processname`, las dos referencias a `/usr/bin/true` se mezclan. Si cuentas la fila del temporizador como otro arranque, duplicas la misma relación. Fíjate en `source_file` y busca `inventory.service` en la tabla. Lo encontrarás en la definición y en la referencia del temporizador.

## Repetir la lectura

Descarga el CSV y ábrelo desde la interfaz, o desde el directorio de descarga con esta orden.

```bash
faramir --ui --ui-timeline sample.csv --ui-view timeline --ui-select 3
```

El índice empieza en cero. El estado `live` describe el origen de la fila. El resultado `not_evaluated` se explica en `hunt_why`. Hay un solo equipo y falta una referencia para comparar.

En un caso real pediría el diario del arranque afectado, la zona horaria del equipo y los registros de cron. Para fijar el inicio del proceso buscaría el evento correspondiente en [auditd con CAAREA](/es/artifacts/linux-auditd-execve/). Con este CSV puedo documentar las dos configuraciones y su relación con el programa. La hora de ejecución queda abierta.

[Volver al índice de persistencia](/es/artifacts/#persistence) · [Columnas de Faramir](https://github.com/jupyterj0nes/faramir/blob/main/docs/output.md)
