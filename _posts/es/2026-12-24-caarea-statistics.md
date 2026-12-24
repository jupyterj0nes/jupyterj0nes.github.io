---
layout: "post"
title: "Por qué 254 ejecuciones aparecen en dos hallazgos"
short: "Hunting estadístico"
date: 2026-12-24 10:06:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 60
lang: "es"
ref: "caarea-statistics"
tags: ["caarea", "dfir", "windows", "linux"]
description: "PING.EXE pasa de 0 de 31 inicios a 254 de 586. Cómo leer los denominadores, el cambio de proporción y el valor q."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "statistics"
---
Sumar las dos filas del vídeo da 508. En el EVTX solo hay **254 inicios de PING.EXE** en el intervalo. La segunda fila vuelve a contar esos mismos procesos porque todos nacieron de `cmd.exe`.

{% include caarea-motion.html clip="stats" caption="Statistics → Compare en la versión de desarrollo. Al cambiar de proceso a pareja se mantienen los mismos recuentos." %}

## Reconstruir la comparación

En **Set up hunt** elijo el equipo de entrenamiento y las dos pruebas de frecuencia. El corte es el 19 de julio de 2019 a las 14:46 UTC. El final queda abierto. Solo comparo inicios de proceso de Sysmon de ese equipo.

![Configuración del inicio del caso en UTC y de las dos pruebas de frecuencia.](/assets/images/caarea/setup.jpg)

{% include caarea-ratio.html %}

**Starts before** cuenta las coincidencias entre los inicios previos al corte. **Starts in case** usa los inicios desde el corte. Los 586 son procesos elegibles entre los 633 eventos del caso. Las demás filas pueden describir otra actividad. Las parejas necesitan dos nombres conocidos.

**Share change** mide la diferencia en puntos porcentuales. Partiendo de cero, calcular cuántas veces aumentó la frecuencia sería una división por cero.

## Qué haría con el resultado

Abro **Compare**, pulso en el patrón y reviso los argumentos y el intervalo entre lanzamientos. Un bucle de comprobación de disponibilidad también puede producir esa distribución. Revisaría si había una tarea programada y si cambió la cobertura del sensor.

![El proceso y la relación de parentesco se pueden comparar en el mismo equipo.](/assets/images/caarea/statistics.png)

El visor calcula un test exacto de Fisher unilateral y ajusta las comparaciones con Benjamini–Hochberg. **q ≤ 0,05** activa el filtro de incrementos significativos. Ese valor mide la evidencia estadística bajo el modelo. Para decidir si la actividad es maliciosa necesito contexto. Aquí la referencia solo tiene 31 inicios, los registros son discontinuos y las llamadas repetidas pueden depender del mismo script.

[Método y límites](https://github.com/jupyterj0nes/caarea/blob/main/docs/window.md#statistical-hunting)

{% include caarea-route.html %}
