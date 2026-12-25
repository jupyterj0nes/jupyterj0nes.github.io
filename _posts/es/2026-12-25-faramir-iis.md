---
layout: post
title: "IIS en Faramir. Tres horas para un controlador eliminado"
short: "IIS en Faramir. Tres horas para un controlador eliminado"
date: 2026-12-25 01:25:00 +0100
category: tools
section: faramir
order: 25
lang: es
ref: tool-faramir-iis
tags: [faramir, dfir, iis, windows, persistence]
description: "Cómo fechar una asignación de IIS con cuatro copias de applicationHost.config y una fila recuperada por Faramir. Incluye CSV y captura."
comments: true
image: /assets/images/social/faramir.png
---
En [este CSV de Faramir](/assets/data/faramir/iis.csv) hay una fila marcada como `deleted` a las **10:00**. Si escribes en el informe que el controlador se eliminó a esa hora, adelantas el borrado al menos una hora. La copia de las 11:00 todavía lo contiene.

[![Fila de Inventory en la ventana de Faramir. El detalle muestra la copia 3 y el límite de las 12:00.](/assets/images/faramir/iis.png)](/assets/images/faramir/iis.png)

## Reconstruir el cambio

Preparé una colección sintética con cuatro copias de `applicationHost.config`, una configuración actual y una colmena de prueba. Procesé la carpeta con `get-iis-handlers` en Faramir 1.0.4. Las horas son del 1 de diciembre de 2026, en UTC. Los dos nombres de clase son ficticios.

| Copia | Hora | Status | Inventory |
|---|---|---|---|
| 1 | 09:00 | Sí | Ausente |
| 2 | 10:00 | Sí | Presente |
| 3 | 11:00 | Sí | Presente |
| 4 | 12:00 | Sí | Ausente |
| Actual | 13:00 | Sí | Ausente |

`Status` ya estaba en la primera copia. Por eso su fila aparece sin fecha. Selecciona la segunda fila para ver cómo se reparte la historia de `Inventory` entre tres campos.

- **`timestamp`** recoge las 10:00 de la primera copia que lo contiene. Solo podemos situar su incorporación entre las 09:00 y las 10:00.
- **`recovered_from`** termina en `CFGHISTORY_0000000003`. Es la última copia en la que se ve el controlador, a las 11:00.
- **`source_file`** incluye `removed by 2026-12-01 12:00:00`. En la copia de las 12:00 ya había desaparecido.

El intervalo que interesa para la retirada es **después de las 11:00 y hasta las 12:00**. `confidence=high` describe la recuperación de la entrada. La regla H1030 marcó ambos controladores como candidatos. Para saber si alguien solicitó `report` revisaría los registros del sitio. Para atribuir la ejecución de código haría falta corroborarlo con telemetría del servidor.

```bash
faramir --ui --ui-timeline iis.csv --ui-view timeline --ui-select 1
```

Repetí la lectura dejando vacía la lista de controladores de la configuración actual. Con las mismas cuatro copias, la versión 1.0.4 devolvió cero filas. Si encuentras ese caso, **revisa las copias directamente**. El [lector de esa versión](https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L2455-L2460) pasa al siguiente fichero si la lista está vacía.

## Qué conservar

Recoge la configuración de `Windows\System32\inetsrv\config`, el [historial de IIS](https://learn.microsoft.com/en-us/iis/configuration/system.applicationhost/confighistory), las colmenas del equipo y los `web.config` de las aplicaciones. Conserva rutas y fechas. El historial de servidor no cubre los cambios de cada `web.config`. La fecha de modificación de ese fichero se aplica a todas sus filas.

En la misma colección puedes revisar [módulos](/es/artifacts/faramir/windows-iis-modules/), [asignaciones de controladores](/es/artifacts/faramir/windows-iis-handlers/) y [configuración explícita de machineKey](/es/artifacts/faramir/windows-iis-machine-key/). Para compartir un caso, evita publicar los ficheros de configuración originales.

[Guía de recogida de IIS](https://github.com/jupyterj0nes/faramir/blob/main/docs/iis.md) · [Índice de persistencia](/es/artifacts/#persistence)
