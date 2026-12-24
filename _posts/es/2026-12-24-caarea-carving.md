---
layout: "post"
title: "Qué recuperó el carving de las dos imágenes"
short: "Carving y procedencia"
date: 2026-12-24 10:03:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 30
lang: "es"
ref: "caarea-carving"
tags: ["caarea", "dfir", "windows", "linux"]
description: "6.688 registros recuperados. Cómo comprobar un offset y separar los restos de disco de las entradas de un fichero activo."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "carving"
---
Lo primero que comprobé al terminar la ingesta fue la columna `state`. Contar todas las filas recuperadas como ejecuciones borradas habría inflado las cifras del caso.

{% include caarea-motion.html clip="carving" caption="Vista de desarrollo durante la segunda pasada. En dorado, registros EVTX huérfanos. En rosa, registros liberados de la MFT." %}

## Repetir la segunda pasada

~~~bash
caarea -f disk.E01 -o disk.csv --carve --process-tree
~~~

El lector normal ya aprovecha celdas libres del registro y entradas liberadas de la MFT. Con `--carve` se buscan estructuras reconocibles en los bytes de la imagen. Si solo tienes un triage, el espacio que quedó fuera de la recogida sigue fuera de alcance.

## Las tres cifras que cuadran el CSV del vídeo

{% include caarea-counts.html %}

Busco una fila de `ntfs:usn:file_create:carved`. Copio el offset que figura junto al artefacto, anoto el volumen y comparo la referencia de fichero con la MFT de esa misma imagen. Si el número de secuencia cambió, podría estar mirando un registro reutilizado.

Un EVTX huérfano puede conservar la hora y perder el contexto del canal. Antes de sumar otra ejecución compruebo si el mismo evento llegó también por un fichero activo o una copia de sombra. Conservo la procedencia de ambas observaciones.

[Qué recupera cada lector](https://github.com/jupyterj0nes/caarea/blob/main/docs/carving.md) · [MFT y diario USN](/es/artifacts/windows-mft-usnjrnl-executables/)

{% include caarea-route.html %}
