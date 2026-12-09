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
description: "Seis imágenes públicas de máquinas comprometidas soltadas en la ventana de faramir, en 33 pasos cortos: cómo se lee la evidencia, las cuatro maneras de mirar el caso y cómo tu veredicto acaba en el timeline. Cada paso con su clip y su línea de comandos."
comments: true
image: /assets/images/social/faramir.png
---
El [primer artículo](/es/tools/faramir-persistence/) es todo línea de comandos. Este es la ventana: `faramir --ui`, o un doble clic en Windows. No hace nada que no haga la línea de comandos, porque cada botón lanza `faramir --case …` por debajo, pero un caso con varias máquinas se lee antes con un dibujo.

Esta página está pensada para seguirla con la ventana abierta. Tiene 33 pasos en cinco partes. Cada paso es una cosa que haces, un clip corto de eso mismo y, donde la hay, la línea de comandos que hace lo mismo. Los clips arrancan cuando entran en pantalla y no tienen sonido. Si prefieres verlo todo seguido antes, este es el recorrido entero, algo más de cuatro minutos:

<video controls playsinline preload="none" style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/full.jpg">
  <source src="/assets/video/faramir-full.mp4" type="video/mp4">
</video>

| Parte | Qué haces | Pasos |
|---|---|---|
| [1. Suelta la evidencia](#part-1) | Hacer un caso con imágenes de disco y triages | 1.1 a 1.8 |
| [2. El caso de un vistazo](#part-2) | Leer los gráficos y filtrar con ellos | 2.1 a 2.6 |
| [3. Cuándo se escribió](#part-3) | Seguir en el tiempo las entradas marcadas | 3.1 a 3.4 |
| [4. Máquina por máquina](#part-4) | Leer todo lo que persiste en una máquina | 4.1 a 4.9 |
| [5. La fila y tu veredicto](#part-5) | Encontrar una fila, leer el porqué y dejar escrito qué es | 5.1 a 5.6 |
| [Referencia](#reference) | Estados, teclas, opciones y todas las líneas de comandos | |

## Antes de empezar

**faramir.** Descarga el binario de tu sistema de la [página de versiones](https://github.com/jupyterj0nes/faramir/releases). No hay nada que instalar. Los binarios publicados llevan la ventana dentro.

**La evidencia.** Todo lo que sale en pantalla es público, así que lo puedes repetir: el controlador de dominio y el equipo de escritorio de [The Stolen Szechuan Sauce](https://dfirmadness.com/the-stolen-szechuan-sauce/) (DFIR Madness), el [triage KAPE de un equipo con WannaCry](https://github.com/cado-security/kape-wannacry) (Cado Security), el [maestro HDFS y el servidor web](https://github.com/ashemery/LinuxForensics) de los casos Linux de Ali Hadi, y su [caso SysInternals](https://archive.org/details/sysinternals-case). Cinco imágenes de disco y un triage, cuatro Windows y dos Linux. Ponlas todas en una carpeta.

Juntas forman un caso raro: seis máquinas que nunca se vieron. Pero cualquiera las puede descargar y cada una tiene sus respuestas publicadas. Lo que faramir encuentra y lo que se le escapa en cada una, de una en una, está en [su propio artículo](/es/tools/faramir-public-evidence/).

## 1. Suelta la evidencia {#part-1}

### 1.1 Arrastra la evidencia a la ventana

Abre la ventana (`faramir --ui`, o un doble clic en Windows) y arrastra encima la carpeta con la evidencia. También valen los ficheros uno a uno, y los botones **Add files…** y **Add a folder…** de abajo a la izquierda. Las imágenes de disco no se montan y el triage no se descomprime antes.

{% include clip.html tool="faramir" name="s101-drag" %}

```bash
faramir --ui --case six-hosts -d /evidence/public   # the window, with the folder already on its list
```

### 1.2 Opción 1: la fecha desde la que se investiga

Un caso nuevo pregunta una sola vez cómo se caza. La primera opción es una fecha. Lo que se escribió antes es cómo eran las máquinas cuando se confiaba en ellas, y pasa a ser la referencia. Lo que se escribió después se mira con más cuidado. Déjala vacía si no la sabes: entonces las máquinas se comparan entre sí.

{% include clip.html tool="faramir" name="s102-baseline" %}

```bash
faramir --case six-hosts --baseline "2020-09-18 00:00"
```

### 1.3 Opción 2: carving

El carving lee cada imagen de disco sector a sector y busca hives del registro y trozos de registros de eventos a los que ya no apunta ningún fichero. Encuentra persistencia que un atacante borró. Lee la imagen entera, así que tarda lo que la imagen sea de grande, y está apagado si no lo marcas. La segunda casilla lee solo el espacio libre, que es más rápido.

{% include clip.html tool="faramir" name="s103-carving" %}

```bash
faramir --case six-hosts --carve               # the whole image
faramir --case six-hosts --carve-unallocated   # only its free space
```

### 1.4 Opción 3: máquinas limpias con las que comparar

Si tienes una máquina que sabes que está limpia (una instalación nueva de la misma versión, una imagen maestra), pásale faramir y da aquí su timeline. Todo lo que tenga se da por bueno en todas las máquinas del caso y no se marca nunca.

{% include clip.html tool="faramir" name="s104-clean" %}

```bash
faramir --case six-hosts --known-good clean-host.csv
```

### 1.5 Opción 4: alfa

Alfa es el único número que pide el hunt: la parte de filas `significant` que aceptas que sean falsas alarmas. 0,05 es una de cada veinte. Si lo bajas, pasan el listón menos filas. La casilla de al lado apaga el hunt del todo, y el timeline es entonces solo lo que persiste.

{% include clip.html tool="faramir" name="s105-alpha" %}

```bash
faramir --case six-hosts --alpha 0.01
faramir --case six-hosts --no-hunt
```

### 1.6 Crea el caso y analiza

Haz clic en **Create the case and analyse**. Yo dejé las cuatro opciones como vienen. Se abren las imágenes y se buscan sus volúmenes, y abajo en la ventana se va escribiendo lo que hace la pasada.

{% include clip.html tool="faramir" name="s106-create" %}

### 1.7 Mira cómo lee

Cada técnica es una tesela: apagada mientras espera, encendida cuando se ha leído, con las filas que ha dado. La barra solo se llena donde hay un total de verdad que llenar. Las seis máquinas tardaron 66 segundos; el clip está acelerado.

{% include clip.html tool="faramir" name="s107-reading" %}

### 1.8 Lo que encontró el hunt

Cuando está todo leído se cazan las filas, y la ventana dice lo que ha encontrado: 8 `significant` y 292 `candidate`, de 6.565 entradas. Después se abre el caso.

{% include clip.html tool="faramir" name="s108-found" %}

```bash
faramir --case six-hosts -d /evidence/public   # the same case, from a terminal
```

**Nota** 292 candidatas son muchas más de las que cuenta el otro artículo, donde cada máquina se pasó por separado. Con varias máquinas en el caso se enciende el test estadístico, que las compara entre sí. Las máquinas de una misma red se parecen, y por eso destaca lo que solo tiene una. Estas seis no tienen nada en común, así que destacan muchas cosas sin más motivo que ese, y cada una de esas filas lo dice en su **why** (`on 1 of 4 hosts; tested, not rare among …`). Las ocho significativas son otra historia: las ocho son de la intrusión de Szechuan Sauce o de su adquisición.

## 2. El caso de un vistazo {#part-2}

### 2.1 Las cifras

El caso se abre en **Overview**. Arriba, lo que marcó el hunt (8 significativas, 292 candidatas) y después el tamaño del caso: filas, máquinas, piezas de evidencia.

{% include clip.html tool="faramir" name="s201-figures" %}

```bash
faramir --ui --case six-hosts --ui-view overview
```

### 2.2 La persistencia en el tiempo

Una barra por periodo, tan alta como las entradas que se escribieron en él. Haz clic en una barra, o arrastra sobre un tramo, y en pantalla queda solo ese tiempo.

{% include clip.html tool="faramir" name="s202-over-time" %}

### 2.3 Lo que dice el hunt

Los estados del hunt en un anillo. Están explicados en la tabla de abajo.

{% include clip.html tool="faramir" name="s203-states" %}

### 2.4 Técnicas y máquinas

Qué técnicas tienen más entradas, y qué máquinas. Cada barra es un filtro.

{% include clip.html tool="faramir" name="s204-bars" %}

### 2.5 Filtra por una máquina

Haz clic en una máquina y todo lo que hay en pantalla pasa a ser solo de ella. El controlador de dominio: 5 significativas, 21 candidatas, 797 filas. `Esc` quita el filtro.

{% include clip.html tool="faramir" name="s205-filter-host" %}

### 2.6 Filtra por un estado

Haz clic en la etiqueta `significant`, arriba, y quedan solo esas filas: dos máquinas, dos técnicas, una noche. `Esc` lo quita.

{% include clip.html tool="faramir" name="s206-filter-state" %}

Los cinco estados del hunt, que tienen el mismo color en toda la ventana:

| Estado | Qué significa |
|---|---|
| `significant` | Pasa el listón del hunt: saltó una regla del nivel más alto, o el test estadístico la encontró lo bastante rara para alfa. Son las que se leen primero. |
| `candidate` | Merece una mirada: una regla de nivel medio, escrita después de la fecha que diste, borrada, o presente en una sola máquina. |
| `habitual` | Lo que trae un sistema, lo que comparten varias máquinas o lo que tiene una máquina limpia. |
| `baseline` | Escrita antes de la fecha desde la que se investiga. |
| `not evaluated` | No hay con qué compararla y ninguna regla ha hablado. |

## 3. Cuándo se escribió {#part-3}

### 3.1 Abre la crónica

**Chronicle** son las mismas filas en el tiempo, un carril por máquina. Lo que el hunt dejó pasar es una banda tenue, más alta donde hay más. Lo que marcó tiene su propia marca.

{% include clip.html tool="faramir" name="s301-lanes" %}

```bash
faramir --ui --case six-hosts --ui-view chronicle
```

### 3.2 Pon el puntero sobre una marca

Pon el puntero sobre una marca y dice lo que es: la máquina, la técnica, la puntuación, la fecha y el comando.

{% include clip.html tool="faramir" name="s302-point" %}

### 3.3 Acércate

La rueda del ratón acerca o aleja alrededor del puntero. Arrastrar desplaza, y un doble clic vuelve a enseñar el caso entero.

{% include clip.html tool="faramir" name="s303-zoom" %}

### 3.4 Abre su fila

Haz clic en una marca y se abre su fila en la tabla, con el porqué. Esta es un servicio cuyo driver corre desde una carpeta `Temp`. Es el driver de la herramienta con la que se adquirió la imagen. Es cierto y es inofensivo, y prefiero verlo.

{% include clip.html tool="faramir" name="s304-open-row" %}

## 4. Máquina por máquina {#part-4}

### 4.1 El mapa

**Explorer** dibuja las máquinas como un mapa. Cada una es un anillo de sus filas por estado, y las que tienen algo marcado brillan.

{% include clip.html tool="faramir" name="s401-map" %}

```bash
faramir --ui --case six-hosts --ui-view explorer
```

### 4.2 El hilo entre dos máquinas

Un hilo une dos máquinas que tienen la misma entrada marcada. Aquí une el escritorio y el controlador de dominio del caso Szechuan Sauce, y acierta: el mismo atacante dejó lo mismo en las dos.

{% include clip.html tool="faramir" name="s402-thread" %}

### 4.3 Abre una máquina

Haz clic en una máquina. Todo lo que persiste en ella queda escrito, una tesela por técnica, y dentro de cada tesela las entradas marcadas van primero. Las técnicas con algo marcado son las primeras teselas.

{% include clip.html tool="faramir" name="s403-host" %}

```bash
faramir --ui --case six-hosts --ui-host 20200918_0347_CDrive
```

### 4.4 Pon el puntero sobre una entrada

Pon el puntero sobre una entrada y dice qué reglas han hablado, su estado y su puntuación. Estos tres servicios hacen `echo` de su propio nombre a una tubería con nombre: es lo que deja el `getsystem` de Meterpreter.

{% include clip.html tool="faramir" name="s404-services" %}

### 4.5 La clave Run

La tesela siguiente son las claves Run del registro. La primera entrada arranca un PowerShell oculto cada vez que enciende la máquina, y tiene 99 puntos de 100.

{% include clip.html tool="faramir" name="s405-run-key" %}

### 4.6 El resto de las teselas

Tareas programadas, y después todas las demás técnicas de las que la máquina tiene entradas. Una tesela que no cabe dice cuántas más tiene.

{% include clip.html tool="faramir" name="s406-tasks" %}

### 4.7 Una técnica como lista

Haz clic en el nombre de una tesela y la técnica se abre como lista de todo lo que tiene: puntuación, estado, fecha, cuenta y comando, las marcadas primero.

{% include clip.html tool="faramir" name="s407-technique" %}

```bash
faramir --ui --case six-hosts --ui-host 20200918_0347_CDrive --ui-technique "windows service"
```

### 4.8 La máquina siguiente

Las flechas izquierda y derecha pasan de máquina en máquina. Windows y Linux se leen igual: en el maestro HDFS las teselas son scripts de initramfs, unidades de systemd, scripts de init y reglas de udev.

{% include clip.html tool="faramir" name="s408-next-host" %}

### 4.9 Vuelve al mapa

`Esc` vuelve atrás: de la lista a las teselas, y de las teselas al mapa.

{% include clip.html tool="faramir" name="s409-back" %}

## 5. La fila y tu veredicto {#part-5}

### 5.1 La tabla

**Timeline** es la tabla: cada fila, en las 19 columnas del CSV. Una fila sin fecha pone `no date`.

{% include clip.html tool="faramir" name="s501-table" %}

```bash
faramir --ui --case six-hosts --ui-view timeline
```

### 5.2 Solo lo marcado, la puntuación más alta primero

Haz clic en **flagged**, arriba, y queda solo lo que marcó el hunt. Haz clic en la columna `SCORE` y salen primero las más altas. La tecla `N` salta a la siguiente fila marcada desde cualquier sitio.

{% include clip.html tool="faramir" name="s502-flagged" %}

```bash
faramir --ui --case six-hosts --ui-view timeline --ui-flagged
```

### 5.3 Busca

Escribe en la caja de búsqueda (`Ctrl+F`). Busca en todas las columnas: `coreupdater` deja dos filas, el mismo servicio en dos máquinas con quince minutos de diferencia.

{% include clip.html tool="faramir" name="s503-search" %}

```bash
faramir --ui --case six-hosts --ui-view timeline --ui-search coreupdater
```

### 5.4 Una fila y su porqué

Haz clic en una fila y se abre su detalle. **why** tiene una línea por motivo: aquí una regla (*en una carpeta del sistema con un nombre que Windows no trae*) y la cuenta de máquinas (*en 2 de 4 máquinas*). **source** dice de dónde se leyó: el hive `SYSTEM` de dentro de la imagen.

{% include clip.html tool="faramir" name="s504-why" %}

```bash
faramir --ui --case six-hosts --ui-view timeline --ui-search coreupdater --ui-select 0
```

### 5.5 Tu veredicto

Marca la fila: `suspicious`, `confirmed` o `benign`. Un segundo clic en el mismo lo quita.

{% include clip.html tool="faramir" name="s505-verdict" %}

### 5.6 Tu nota

Escribe lo que has encontrado y haz clic en **Save notes**. El veredicto y la nota se escriben en el CSV, en sus dos últimas columnas, y pasan al siguiente timeline cuando añades evidencia al caso. Cualquier herramienta que abra el CSV los ve.

{% include clip.html tool="faramir" name="s506-note" %}

Para traer a un timeline nuevo los veredictos y las notas de uno anterior de la misma evidencia desde un terminal:

```bash
faramir -d /evidence/public -o new.csv --carry-marks six-hosts.csv
```

## Referencia {#reference}

### Cambiar cómo se caza el caso

**Options**, arriba a la derecha, vuelve a enseñar las cuatro opciones del paso 1. **Save and hunt again** las aplica a las filas ya leídas, sin leer otra vez ninguna evidencia. **Read all the evidence again** empieza de cero, que es lo que hace falta al encender el carving.

[![Las opciones de un caso en la ventana de faramir: la fecha desde la que se investiga, el carving, las máquinas limpias con las que comparar y alfa](/assets/images/faramir/options.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/faramir/options.webp)

```bash
faramir --ui --case six-hosts --ui-options            # the window, on its options
faramir --case six-hosts --baseline 2020-09-18       # hunt again with a date, nothing is read
```

### Añadir y quitar evidencia

Suelta más evidencia sobre un caso abierto y se añade: solo se leen las piezas nuevas, y después el hunt vuelve a correr sobre todo, porque una máquina más cambia lo que se dice de las otras. El aspa que hay junto a cada pieza de evidencia, a la izquierda, la saca del caso con sus filas. La evidencia en sí no se toca nunca.

```bash
faramir --case six-hosts -f /evidence/another-host.E01    # add a piece
faramir --case six-hosts --remove another-host.E01        # take it out
```

### Teclas

| Tecla | Qué hace |
|---|---|
| `1` `2` `3` `4` | Overview, chronicle, explorer, timeline |
| `Ctrl+F` | Buscar en todas las columnas |
| `Ctrl+O` | Abrir un caso |
| `↑` `↓` o `K` `J` | La fila anterior, la siguiente |
| `PgUp` `PgDn` | De quince en quince filas |
| `N` | La siguiente fila que marcó el hunt |
| `←` `→` | En el explorador, la máquina anterior y la siguiente |
| `Esc` | Cierra la fila y después quita el filtro; en el explorador, vuelve atrás |
| clic derecho en una fila | Copiar su comando, quedarse con su máquina, su técnica o la hora de alrededor, marcarla |
| `F1` | La lista de teclas |

[![El cuadro About de la ventana de faramir, con qué la dibuja y la lista de teclas](/assets/images/faramir/keys.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/faramir/keys.webp)

### Vistas y notas

Un filtro se puede guardar con nombre en el menú **View**, junto a las preguntas de siempre: lo que marcó el hunt, solo lo significativo, lo que ya no está en el sistema vivo, lo que has marcado tú. **Notes**, arriba a la derecha, es una página del caso: la alerta con la que empezó, qué resultó ser cada máquina, qué falta por comprobar. Las vistas y las notas se guardan en el fichero del caso.

### Todas las líneas de comandos de esta página

| En la ventana | Desde un terminal |
|---|---|
| Abrir la ventana | `faramir --ui` |
| Abrir un caso | `faramir --ui --case six-hosts` |
| Soltar evidencia y analizar | `faramir --case six-hosts -d /evidence/public` |
| La fecha desde la que se investiga | `--baseline "2020-09-18 00:00"` |
| Carving | `--carve`, `--carve-unallocated` |
| Máquinas limpias | `--known-good clean-host.csv` |
| Alfa, o sin hunt | `--alpha 0.01`, `--no-hunt` |
| Una vista | `--ui-view overview`, `chronicle`, `explorer`, `timeline` |
| Una máquina en el explorador | `--ui-host NOMBRE` |
| Una técnica de esa máquina como lista | `--ui-host NOMBRE --ui-technique "windows service"` |
| Solo lo marcado | `--ui-flagged` |
| Una búsqueda | `--ui-search TEXTO` |
| Una fila con su detalle abierto | `--ui-select N` |
| Las opciones, las notas, las teclas | `--ui-options`, `--ui-notes`, `--ui-about` |
| Un timeline sin caso | `faramir --ui --ui-timeline host.csv` |

El camino de ida y vuelta a agentc00pr, qué dibuja la ventana y cómo se enseñan las filas recuperadas por carving están en [la página de la ventana](https://github.com/jupyterj0nes/faramir/blob/main/docs/window.md) de la documentación. Todas las opciones de la línea de comandos están en `faramir --help`.

Gracias a DFIR Madness, Ali Hadi y Cado Security por publicar evidencia con la que cualquiera puede probar una herramienta.
