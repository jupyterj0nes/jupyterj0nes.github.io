---
layout: "post"
title: "Cómo leer una línea de comandos en el Timeline"
short: "Timeline y fuentes"
date: 2026-12-24 10:02:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 20
lang: "es"
ref: "caarea-timeline"
tags: ["caarea", "dfir", "windows", "linux"]
description: "Una fila de Sysmon permite seguir el proceso. Las fuentes de disco ayudan a situar el fichero antes y después."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "timeline"
---
Arrastro la carpeta que contiene las dos imágenes y los cinco EVTX. Antes de filtrar miro qué fuentes llegaron. Si el host solo tiene registros de Sysmon, la ausencia de eventos 4688 dice bastante poco sobre su política de auditoría.

{% include caarea-motion.html clip="timeline" caption="En la versión de desarrollo, Sources only deja todo el espacio a las fuentes. Unfold all despliega los tipos de registro." %}

## De la gráfica a la tabla

1. Elijo el equipo de entrenamiento y compruebo las fechas cubiertas por Sysmon.
2. En la vista de desarrollo abro **Sources only → Unfold all**. Recorro las filas hasta el final. Una zona en blanco también puede deberse a un hueco de recogida.
3. Vuelvo con **Back to timeline**. Busco `vssadmin.exe` y selecciono la creación de proceso de las **14:47:40.706 UTC**.
4. Desplazo la tabla hasta **Command line**. En el vídeo la hora queda fija a la izquierda. Leo el argumento completo antes de clasificar la fila.

![La fila seleccionada conserva la hora UTC al desplazar la tabla hacia los argumentos.](/assets/images/caarea/cover.jpg)

## ¿Qué diferencia hay entre dos filas con el mismo nombre?

El 4688 y Sysmon 1 pueden describir el mismo arranque. Compruebo equipo, hora, PID, ejecutable y padre. Cuando tengo `ProcessGuid`, lo sigo en el EVTX. Una entrada de Amcache con ese nombre requiere otra lectura.

Si el CSV viaja solo, todavía puedo revisar sus [19 columnas](https://github.com/jupyterj0nes/caarea/blob/main/docs/csv-format.md). Para distinguir dos instancias del mismo ejecutable conservo también `.caarea`. El [visor de procesos](/es/tools/caarea-process-tree/) usa esos enlaces para reconstruir las ramas.

## Las 75 fuentes que aparecen en la grabación

Los nombres de los grupos corresponden a los del visor. Por ejemplo, las 749 filas de **Inicios de proceso** incluyen cierres y procesos observados por otros sensores. Para contar los arranques de Sysmon selecciono la etiqueta `evtx:sysmon:1`.

{% include caarea-lanes.html %}

{% include caarea-route.html %}
