---
layout: post
title: "La ventana de faramir, paso a paso"
short: "La ventana de faramir, paso a paso"
date: 2026-12-09 01:00:00 +0100
category: tools
section: faramir
order: 15
lang: es
ref: tool-faramir-window
tags: [faramir, persistencia, gui, hunt, szechuan-sauce, wannacry, linux, dfir]
description: "Seis imágenes públicas de máquinas comprometidas soltadas en la ventana de faramir: cómo se lee la evidencia, las cuatro maneras de mirar el caso y cómo tu veredicto acaba en el timeline."
comments: true
---
El [primer artículo](/es/tools/faramir-persistence/) es todo línea de comandos. Este es la ventana: `faramir --ui`, o un doble clic en Windows. No hace nada que no haga la línea de comandos, porque cada botón lanza `faramir --case …` por debajo, pero un caso con varias máquinas se lee antes con un dibujo.

El recorrido entero es este vídeo, de unos cinco minutos. Debajo está lo mismo paso a paso, cada paso con su trozo del vídeo y el comando que hace lo mismo desde un terminal.

<video controls playsinline preload="none" style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/full.jpg">
  <source src="/assets/video/faramir-full.mp4" type="video/mp4">
</video>

## La evidencia

Todo lo que sale en pantalla es público, así que lo puedes repetir: el controlador de dominio y el equipo de escritorio de [The Stolen Szechuan Sauce](https://dfirmadness.com/the-stolen-szechuan-sauce/) (DFIR Madness), el [triage KAPE de un equipo con WannaCry](https://github.com/cado-security/kape-wannacry) (Cado Security), el [maestro HDFS y el servidor web](https://github.com/ashemery/LinuxForensics) de los casos Linux de Ali Hadi, y su [caso SysInternals](https://archive.org/details/sysinternals-case). Cinco imágenes de disco y un triage, cuatro Windows y dos Linux.

Metidas en una carpeta forman un caso raro: seis máquinas que nunca se vieron. Pero cualquiera las puede descargar y cada una tiene sus respuestas publicadas. Lo que faramir encuentra y lo que se le escapa en cada una, de una en una, está en [su propio artículo](/es/tools/faramir-public-evidence/).

## 1. Suelta la evidencia

<video autoplay loop muted playsinline controls style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/reading.jpg">
  <source src="/assets/video/faramir-reading.mp4" type="video/mp4">
</video>

1. Abre la ventana: `faramir --ui`.
2. Arrastra encima la carpeta con la evidencia, o los ficheros uno a uno. Las imágenes no se montan y el triage no se descomprime antes.
3. Un caso nuevo pregunta una sola vez cómo se caza. Son cuatro opciones y cada una explica lo que hace: la fecha desde la que se investiga, el carving, timelines de máquinas limpias con las que comparar y alfa. Yo las dejé como vienen. Cualquiera se puede cambiar después, y el hunt vuelve a correr sin leer la evidencia otra vez.
4. **Create the case and analyse.**

Mientras lee, la ventana va diciendo lo que hace. Cada técnica es una tesela: apagada mientras espera, encendida cuando se ha leído, con las filas que ha dado. La barra solo se llena donde hay un total de verdad que llenar, y abajo quedan las últimas cosas que ha dicho la pasada: la imagen abierta, cada volumen copiado, cada hive en el que busca claves borradas, los registros de eventos.

Las seis máquinas tardaron 66 segundos. Después corre el hunt y dice lo que ha encontrado: 8 `significant` y 292 `candidate`, de 6.565 entradas.

Desde un terminal es una línea, y escribe el mismo caso:

```bash
faramir --case six-hosts -d /evidence/public
```

**Nota** 292 candidatas son muchas más de las que cuenta el otro artículo, donde cada máquina se pasó por separado. Con varias máquinas en el caso se enciende el test estadístico, que las compara entre sí. Las máquinas de una misma red se parecen, y por eso destaca lo que solo tiene una. Estas seis no tienen nada en común, así que destacan muchas cosas sin más motivo que ese. Las ocho significativas son otra historia: las ocho son de la intrusión de Szechuan Sauce o de su adquisición.

## 2. El caso de un vistazo

<video autoplay loop muted playsinline controls style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/overview.jpg">
  <source src="/assets/video/faramir-overview.mp4" type="video/mp4">
</video>

El caso se abre en **Overview**: las cifras del hunt, la persistencia en el tiempo, los estados en un anillo, técnicas, máquinas, dónde se marcó, a qué horas se escribe y las puntuaciones.

Cada gráfico es también un filtro:

1. Haz clic en una máquina y todo lo que hay en pantalla pasa a ser solo de ella. El controlador de dominio: 5 significativas, 21 candidatas, 797 filas.
2. `Esc` quita el filtro.
3. Haz clic en `significant`, arriba, y quedan solo esas filas: dos máquinas, dos técnicas, una noche.

## 3. Cuándo se escribió

<video autoplay loop muted playsinline controls style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/chronicle.jpg">
  <source src="/assets/video/faramir-chronicle.mp4" type="video/mp4">
</video>

**Chronicle** son las mismas filas en el tiempo, un carril por máquina. Lo que el hunt dejó pasar es una banda tenue. Lo que marcó tiene su propia marca.

1. Pon el puntero sobre una marca para leerla.
2. La rueda del ratón acerca o aleja alrededor del puntero. Arrastrar desplaza, y un doble clic vuelve a enseñar el caso entero.
3. Haz clic en una marca y se abre su fila en la tabla, con el porqué.

La marca del vídeo es un servicio cuyo driver corre desde una carpeta `Temp`. Es el driver de la herramienta con la que se adquirió la imagen. Es cierto y es inofensivo, y prefiero verlo.

## 4. Máquina por máquina

<video autoplay loop muted playsinline controls style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/explorer.jpg">
  <source src="/assets/video/faramir-explorer.mp4" type="video/mp4">
</video>

**Explorer** dibuja las máquinas como un mapa. Cada una es un anillo de sus filas por estado, y las que tienen algo marcado brillan. Un hilo une dos máquinas que tienen la misma entrada marcada. Aquí une el escritorio y el controlador de dominio del caso Szechuan Sauce, y acierta: el mismo atacante dejó lo mismo en las dos.

1. Haz clic en una máquina. Todo lo que persiste en ella queda escrito, una tesela por técnica, con las entradas marcadas primero. En el controlador de dominio las dos primeras teselas son el caso: los tres servicios que hacen `echo` a una tubería con nombre (el `getsystem` de Meterpreter), `coreupdater.exe`, y el valor Run que arranca un PowerShell oculto, con 99 puntos.
2. Pon el puntero sobre una entrada y dice qué reglas han hablado.
3. Haz clic en el nombre de una tesela y la técnica se abre como lista, las marcadas primero, con fecha y cuenta.
4. Las flechas izquierda y derecha pasan a la máquina siguiente. `Esc` vuelve atrás, primero a las teselas y luego al mapa.

Las máquinas Windows y Linux se leen igual. En el maestro HDFS las teselas son scripts de initramfs, unidades de systemd, scripts de init y reglas de udev.

Para abrir la ventana directamente en una máquina:

```bash
faramir --ui --case six-hosts --ui-host 20200918_0347_CDrive
```

## 5. La fila y tu veredicto

<video autoplay loop muted playsinline controls style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/verdict.jpg">
  <source src="/assets/video/faramir-verdict.mp4" type="video/mp4">
</video>

**Timeline** es la tabla: cada fila en las 19 columnas del CSV.

1. Haz clic en **flagged**, arriba, y queda solo lo que marcó el hunt. Haz clic en la columna `SCORE` y salen primero las más altas.
2. Escribe en la caja de búsqueda. Busca en todas las columnas: `coreupdater` deja dos filas, el mismo servicio en dos máquinas con quince minutos de diferencia.
3. Haz clic en una fila. Su detalle dice por qué se marcó (*en una carpeta del sistema con un nombre que Windows no trae*, y *en 2 de 4 máquinas*) y de dónde se leyó: el hive `SYSTEM` de dentro de la imagen.
4. Márcala: `suspicious`, `confirmed` o `benign`, y una nota con tus palabras.

El veredicto y la nota se escriben en el CSV, en sus dos últimas columnas, y pasan al siguiente timeline cuando añades evidencia al caso. Cualquier herramienta que abra el CSV los ve.

## Lo demás

Las teclas (`1` a `4` cambian de vista, `Ctrl+F` busca, `N` salta a la siguiente fila marcada, `F1` las lista todas), las vistas guardadas, las notas del caso y el camino de ida y vuelta a agentc00pr están en [la página de la ventana](https://github.com/jupyterj0nes/faramir/blob/main/docs/window.md) de la documentación.

Gracias a DFIR Madness, Ali Hadi y Cado Security por publicar evidencia con la que cualquiera puede probar una herramienta.
