---
layout: "post"
title: "Del proceso seleccionado al vídeo para el cliente"
short: "Árbol de procesos y exportación"
date: 2026-12-24 10:07:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 70
lang: "es"
ref: "caarea-process-tree"
tags: ["caarea", "dfir", "windows", "linux"]
description: "Cómo conservar la relación entre los ocho nodos del ejemplo, elegir el reloj y revisar qué datos saldrán en el GIF o MP4."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "process-tree"
---
Si parto de `vssadmin.exe`, solo veo el final de una rama. Subo hasta el PowerShell con PID 3912 y lo dejo seleccionado. Así puedo explicar por qué revisé las otras dos consolas.

{% include caarea-motion.html clip="tree" caption="Ocho procesos del ejercicio. La reproducción comprime la espera inicial y conserva las horas UTC." %}

## Comprobar el árbol

Desde el hallazgo abro **Timeline → Processes**. Contrasto cada salto con `ProcessGuid` y `ParentProcessGuid` en Sysmon. Si la fuente solo ofrece PID, compruebo equipo, hora, fin de proceso y arranque del sistema. Conservo el CSV y el fichero `.caarea` para volver a la evidencia.

## Preparar el recorte

La exportación del vídeo está en desarrollo. En **Export GIF / MP4** elijo la instancia que conecta las ramas. El estudio muestra una selección limitada del árbol. Compruebo el contador de enlaces omitidos antes de describirla como completa.

{% include caarea-motion.html clip="export" caption="Design y Timing permiten ajustar el logotipo, los textos y la escala temporal sin tocar las evidencias." %}

1. En **Design** reviso el título, el pie, el logotipo y los nombres visibles. Para compartir fuera del equipo parto de etiquetas genéricas.
2. En **Timing** elijo tiempo transcurrido o UTC. Una pausa comprimida debe quedar clara en la presentación.
3. En **Steps** marco las tres solicitudes de cambios. Las etiquetas son anotaciones del analista.
4. Previsualizo el primer y último fotograma. Reviso también los textos libres, que pueden revelar más que el propio árbol.

Ambos formatos usan FFmpeg localmente. Para MP4 hace falta `libx264`. Para un informe enlazo el fichero de vídeo junto a una tabla con las horas originales y la procedencia de cada fila.

[Opciones y límites del estudio](https://github.com/jupyterj0nes/caarea/blob/main/docs/window.md#export-a-process-tree-for-a-client)

{% include caarea-route.html %}
