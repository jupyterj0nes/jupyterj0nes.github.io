---
layout: post
title: "Leer un disco montado, sin hacer la imagen"
short: "Volúmenes montados y sistemas en vivo"
date: 2026-11-18 20:30:00 +0100
category: tools
section: masstin-read
order: 30
lang: es
ref: tool-masstin-live-volumes
tags: [masstin, triage, vss, bloqueador-escritura, respuesta-incidentes, dfir]
description: "masstin lee el volumen en bruto de una unidad montada o de un sistema en vivo, con sus copias de sombra, sin crear antes una imagen forense."
comments: true
image: /assets/images/social/masstin.png
---
Hacer la imagen de un disco de un terabyte lleva horas. Hay casos en los que esas horas no las tienes: el cliente quiere saber *ahora* si el atacante pasó de ese servidor a los demás, y la respuesta está en unos logs que ocupan unos cientos de megas.

masstin puede leerlos directamente del volumen:

```bash
masstin -a parse-image -d D: -o timeline.csv
```

Le das la letra de la unidad y lee el volumen en bruto. No pasa por el sistema de ficheros de Windows, y por eso da igual que los logs estén abiertos y bloqueados por el servicio de eventos.

`parse-image` es una de las partes de [`parse`](/es/tools/masstin-parse/): la que lee imágenes de disco y volúmenes montados. `masstin -a parse -d D:` hace lo mismo, porque `parse` reconoce la letra de unidad y lee el volumen de la misma forma. Aquí se nombra `parse-image` porque ya sabes qué le estás dando.

Al terminar, masstin enseña el mismo desglose por origen que en `parse`: cuántos eventos salieron de cada log. Es la forma de saber que ha ido bien.

## Dos situaciones

**El disco está en un bloqueador de escritura.** Lo has sacado de la máquina, lo conectas a tu equipo de análisis por un bloqueador y aparece como `E:`. En lugar de esperar a la imagen, o mientras la haces en otra ventana, lees los logs.

**El sistema está encendido.** Estás en el servidor, o conectado a él, y lees su propio disco `C:`. Es triage en vivo: en un par de minutos tienes la timeline de esa máquina.

## Con las copias de sombra

Esto es lo que lo distingue de copiar la carpeta `winevt\Logs` a mano. masstin lee también **todas las copias de sombra (VSS)** que haya en el volumen.

Los logs de una copia de sombra de hace dos semanas pueden contener lo que el atacante borró ayer. Es una de las formas más baratas de recuperar eventos, y sale sola, sin pedirla. Lo explico en [el artículo de VSS](/es/tools/masstin-vss-recovery/).

## Varios volúmenes

```bash
# dos unidades
masstin -a parse-image -d D: -d E: -o timeline.csv

# todos los volúmenes NTFS del sistema
masstin -a parse-image --all-volumes -o timeline.csv
```

`--all-volumes` es para cuando no sabes en cuál está Windows, o cuando llegas a un servidor con seis discos y no quieres ir preguntando.

## Lo que hay que saber

**Hacen falta privilegios.** Leer un volumen en bruto requiere ejecutar como Administrador en Windows, o con `sudo` en Linux. Sin eso, el sistema no te deja abrir el dispositivo.

**En vivo, modificas la máquina.** Poco, pero algo: ejecutar cualquier programa en un sistema encendido deja rastro (el propio prefetch de masstin, por ejemplo). Si el caso puede acabar en un juzgado, apúntalo en tus notas y, cuando puedas, haz también la imagen. masstin lee, no escribe en el volumen; el CSV de salida ponlo en otra unidad. Los ejemplos de arriba escriben `timeline.csv` en la carpeta en la que estás; en un sistema en vivo, dale a `-o` una ruta completa en otro disco, por ejemplo `-o F:\caso\timeline.csv` si `F:` es tu disco externo.

**Una trampa de PowerShell.** En Windows PowerShell 5.1, el que trae Windows de fábrica, una ruta **con espacios** y terminada en `\` se come los argumentos que vienen detrás: `-d 'D:\mi caso' -o salida.csv` le llega al programa como una sola ruta rara. Pasa igual con comillas simples que con dobles. masstin lo detecta y avisa, pero lo más seguro es no poner la barra final. En PowerShell 7.3 o posterior ya no ocurre.

## Cuándo hacer la imagen de todas formas

Esto no sustituye a la imagen. La timeline de masstin contesta a «quién entró dónde», y un caso tiene muchas más preguntas. Lo que te da es una respuesta en minutos a la pregunta que suele decidir qué haces a continuación: qué otras máquinas hay que mirar.
