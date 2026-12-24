---
layout: "post"
title: "Hunting por reglas sin recortar el historial"
short: "Hunting por reglas"
date: 2026-12-24 10:04:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 40
lang: "es"
ref: "caarea-hunting"
tags: ["caarea", "dfir", "windows", "linux"]
description: "Del filtro de línea de comandos a las cinco coincidencias de la demo. Qué selecciona cada control y qué queda fuera."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "hunting"
---
`vssadmin.exe` también sirve para consultar copias. Si alertase por el nombre, acabaría revisando tareas de administración a diario. En la grabación abro **VSS-DELETE** y compruebo tres campos.

| Campo | Condición de la demo |
|---|---|
| Process | `vssadmin.exe` |
| Artifact | Sysmon 1 o Security 4688 |
| Command | Contiene `delete shadows` |

{% include caarea-motion.html clip="rules" caption="Editor en desarrollo. Al concretar el argumento, Live preview muestra la fila que sigue cumpliendo las condiciones." %}

Pruebo la regla con una consulta de inventario y compruebo que queda fuera. Un filtro literal puede perder variantes de espaciado. También se quedará sin coincidencia si la auditoría omitió los argumentos. Antes de estrechar el filtro miro cuántas filas llevan el campo vacío.

## Lanzar la búsqueda global

En **Hunting → Set up hunt** selecciono `TRAINING-01`, dejo 25 reglas activas y fijo el inicio en **2019-07-19 14:46 UTC**. Dejo el final en blanco. La búsqueda utiliza ese alcance aunque el Timeline muestre una sola fila. Marco las dos pruebas estadísticas.

{% include caarea-motion.html clip="hunting" caption="Configuración y ejecución del hunt global en la versión de desarrollo. Se evalúan 633 eventos del equipo elegido." %}

**Rule matches** devuelve cinco eventos en este ejercicio. Abro el resultado de `vssadmin.exe` en el Timeline. El proceso padre y el argumento explican por qué saltó. Para saber si cambió el volumen necesito evidencia adicional.

![El detalle del evento conserva los argumentos relevantes y la referencia a Sysmon.](/assets/images/caarea/event.jpg)

## Al procesar por consola

~~~bash
caarea -d evidence -o case.csv --process-tree --hunt --hunt-output findings.csv
~~~

El motor de consola aplica las [reglas integradas](https://github.com/jupyterj0nes/caarea/blob/main/docs/hunting.md). El perfil editado en pantalla y los tests estadísticos de la demo pertenecen al visor en desarrollo. Sus resultados interactivos se mantienen separados de la puntuación del CSV.

{% include caarea-route.html %}
