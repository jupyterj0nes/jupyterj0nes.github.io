---
layout: "post"
title: "CAAREA y el rastro de una ejecución"
short: "CAAREA en dos minutos"
date: 2026-11-18 23:30:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 10
lang: "es"
ref: "tool-caarea"
tags: ["caarea", "dfir", "windows", "linux"]
description: "Tres utilidades de recuperación, tres consolas distintas y un mismo PowerShell. De la imagen de disco al árbol de procesos en Windows y Linux."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "execution"
---
{% include caarea-film.html %}

En mi anterior empresa escribí `process_hunter`, un script de Python que usaba desde la consola para recorrer árboles de procesos. Quería ahorrar tiempo en una tarea bastante ingrata. Cada vez que encontraba algo interesante volvía a buscar el PID del padre, luego el del abuelo y así hasta perder el hilo.

Ahora hago esa búsqueda en **CAAREA**. La CLI sigue ahí. La interfaz me deja ver la línea de comandos junto a las otras huellas de la máquina y volver al registro original cuando algo no cuadra.

## Once segundos y tres consolas

En la muestra de Sysmon del vídeo saltan tres alertas. Si agrupo por PID del padre inmediato, las tres quedan separadas.

| 19 julio 2019 · UTC | PID de cmd.exe | Proceso | Acción solicitada |
|---|---:|---|---|
| 14:47:40.706 | 6896 | `vssadmin.exe` | Borrar copias de sombra |
| 14:47:45.624 | 4500 | `wbadmin.exe` | Eliminar el catálogo de copias |
| 14:47:52.010 | 6216 | `bcdedit.exe` | Deshabilitar la recuperación |

Al subir otro nivel aparece **`powershell.exe`, PID 3912**, creado a las 14:43:03. Ahí está el detalle que me interesa. Si hubiera empezado a recoger registros a las 14:46, justo donde fijé el inicio del caso, habría perdido al padre común.

{% include caarea-motion.html clip="tree" caption="Las tres ramas llegan al mismo PowerShell. El reloj sigue las horas UTC originales." %}

Los [eventos 1 de Sysmon](/es/artifacts/windows-sysmon-execution/) documentan los procesos y sus argumentos. Para informar de que alguien consiguió borrar las copias tendría que comprobar el resultado en el volumen y en los registros de copia de seguridad.

## Abrir el caso

Compilo desde [el repositorio](https://github.com/jupyterj0nes/caarea). El vídeo enseña una versión de desarrollo. El código público ya tiene interfaz gráfica, visor de procesos, timeline y reglas. Las guías identifican qué opciones pertenecen al avance.

~~~bash
cargo build --release --locked
caarea --ui
~~~

El ejecutable queda en `target/release`. En estos ejemplos está en el PATH. Si ya tengo un directorio con las imágenes y los triages, suelo dejarlo procesando por consola.

~~~bash
caarea -d evidence -o case.csv --process-tree --hunt
caarea --ui --ui-timeline case.csv
~~~

Guardo juntos `case.csv` y `case.caarea`. El segundo conserva los enlaces resueltos entre procesos y los detalles de los hallazgos.

## Qué hay en la demostración

Dos imágenes de laboratorio y cinco ficheros de [EVTX-ATTACK-SAMPLES](https://github.com/sbousseaden/EVTX-ATTACK-SAMPLES). Son ejercicios distintos con sus fechas originales. El conjunto reúne **14.732 filas**, [75 tipos de registro en ocho grupos](/es/tools/caarea-timeline/#sources). En el host de entrenamiento hay diez días entre las primeras y las últimas muestras. Hay huecos en la recogida.

{% include caarea-route.html %}

## Qué puedo sostener con una fila

Una entrada en Amcache sitúa un fichero en el inventario. Una tarea registrada describe una acción prevista. Un inicio de proceso deja otra evidencia. Para revisar qué estaba configurado en Run, las definiciones de tareas o el repositorio WMI uso [Faramir](/es/tools/faramir-persistence/). Para buscar la ejecución vuelvo a CAAREA.

El [catálogo de artefactos](/es/artifacts/#execution) explica dónde se guarda cada rastro, qué hora estamos leyendo y con qué otra fuente conviene cruzarlo.
