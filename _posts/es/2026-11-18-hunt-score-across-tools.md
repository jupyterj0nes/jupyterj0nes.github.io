---
layout: post
title: "Cómo se calcula la puntuación del hunt: la misma escala en todas las herramientas"
short: "Las columnas hunt: los mismos estados y la misma escala"
date: 2026-11-18 23:52:00 +0100
category: tools
section: family
order: 20
lang: es
ref: tool-family-hunt-scale
tags: [hunt, hunt_score, masstin, caarea, faramir, allymacb, etcdump, estadistica, dfir]
description: "Las tres columnas del hunt significan lo mismo en masstin, caarea, faramir, allymacb y etcdump: los mismos estados, una escala de 0 a 100 que mide rareza y no confianza, y reglas cuyo peso se mide en máquinas limpias."
comments: true
image: /assets/images/social/tools.png
---
Todas las herramientas de esta página acaban sus timelines con las mismas columnas: `hunt`, `hunt_score` y `hunt_why`. Y en todas significan lo mismo. Este artículo explica qué, porque sin saberlo un `significant` con 66 puntos no dice mucho, y sabiéndolo se puede comparar una fila de logins con una de persistencia.

## En corto

Cada fila lleva tres cosas: un estado (`hunt`), un número de 0 a 100 (`hunt_score`) y el motivo escrito (`hunt_why`).

**El número mide lo rara que es la fila, no lo maliciosa que es.** Cada diez puntos, diez veces más rara: 10 es una fila limpia de cada diez, 20 una de cada cien, 30 una de cada mil.

```
hunt_score = el mayor de    A) las reglas que saltaron, sumadas
                            B) el test estadístico
                            (nunca los dos sumados; 100 como mucho)
```

**A) Las reglas.** Cada regla mira un hecho de la fila: su comando, su carpeta, su nombre. Lo que vale una regla no lo elige quien la escribe: se mide contando cuántas veces salta en máquinas limpias.

| Nivel de la regla | Ejemplos | Puntos | Estado que da |
|---|---|---|---|
| alto | PowerShell codificado, `mshta http://…`, un nombre del sistema fuera de su carpeta, un shell inverso | El máximo que permite la referencia limpia si nunca saltó en ella: 33 en faramir, 39 en caarea, 56 en allymacb | `significant` |
| medio | PowerShell con ventana oculta, una herramienta de acceso remoto, un cron cada minuto | Lo mismo si nunca saltó; menos si algunas filas limpias la muestran | `candidate` |
| bajo | Ya no está en el sistema, nombre con pinta de aleatorio | Medidos igual | Por sí sola no cambia el estado que dio un test u otra regla |

Dos reglas que miran hechos distintos se suman: en faramir, un PowerShell oculto (33) que ejecuta un script desde una carpeta donde no se instala nada (33) son 66. Las que miran el mismo hecho cuentan una vez: tres reglas que dicen «está en AppData» valen lo que la más fuerte de las tres.

**B) El test estadístico.** Necesita algo con lo que comparar: una fecha de inicio o varias máquinas. Sin ninguna de las dos está apagado y todo sale de las reglas. Compara cada fila investigada con las de referencia y da 13 puntos si una de cada veinte filas de referencia es igual de rara, 20 si una de cada cien, 30 si una de cada mil. Con N filas de referencia nunca puede decir más que «una entre N + 1».

**Lo que saca una fila del examen.** Estas valen 0 puntos, salte lo que salte:

| La fila | Estado |
|---|---|
| está en las máquinas limpias de referencia, o en tu lista de conocidos | `habitual` |
| viene de fábrica con el sistema (y no saltó una regla alta) | `habitual` |
| está en varias máquinas del caso | `habitual` |
| es anterior a la fecha de inicio | `baseline` |

**Cómo leer el número.** De 0 a 21, como cualquier otra. De 22 a 47, algo fuerte habló: en faramir, una regla que nunca salta en limpio. De 48 a 73, dos cosas distintas coinciden. De 74 para arriba, tres o más, o dos reglas en una herramienta con mucha referencia. La decisión sigue siendo de una persona, en `verdict`.

El resto del artículo es lo mismo, con el detalle.

## Los estados

La columna `hunt` solo puede tener una de estas palabras:

| Estado | Qué significa |
|---|---|
| `significant` | Pasa el listón: una regla alta, o una rareza estadística que aguanta la corrección por haber mirado miles de filas |
| `candidate` | No pasa el listón, pero merece un vistazo: una regla media, algo raro sin llegar, algo borrado |
| `habitual` | Algo lo avala: está en una máquina limpia de referencia, o en muchas máquinas del caso, o en una lista de conocidos |
| `baseline` | Es de antes de la fecha que diste como inicio. Sirve de referencia, no se juzga |
| `not_evaluated` | No se pudo comparar con nada |
| vacío | No se ejecutó el hunt, o nadie tuvo nada que decir de esa fila |

Hay una palabra que no aparece a propósito: *sospechoso*. Eso lo decide una persona, y va en otra columna, `verdict`, en la que ninguna herramienta escribe.

## La escala

<figure class="diagram"><img src="/assets/images/diagrams/hunt-scale-es.svg" alt="La escala es logarítmica: de 20 a 30 puntos no hay un poco más de rareza, hay diez veces más." loading="lazy"><figcaption>La escala es logarítmica: de 20 a 30 puntos no hay un poco más de rareza, hay diez veces más.</figcaption></figure>

`hunt_score` va de 0 a 100 y mide **lo rara que es la fila**, no lo segura que está la herramienta.

La idea es sencilla: cada diez puntos, la fila es diez veces más rara. Para quien quiera la cuenta, es `−10 · log10(p)`, donde `p` es la proporción de filas normales que se ven al menos así de raras. Si la fórmula no te dice nada, quédate con la tabla:

| Puntos | Se lee como |
|---|---|
| 0 | Como cualquier otra |
| 13 | Una de cada veinte |
| 20 | Una de cada cien |
| 30 | Una de cada mil |
| 60 | Una de cada millón |
| 100 | El tope |

Por eso `hunt_score >= 30` quiere decir lo mismo en la timeline de masstin que en la de faramir: lo que es más raro que uno entre mil.

Cuando dos reglas independientes coinciden en una fila, sus puntos se suman. Es lo que pasa con las probabilidades de cosas independientes: se multiplican, y en una escala logarítmica multiplicar es sumar. El `invoice.pdf.exe` del laboratorio tiene 78 en caarea porque lleva dos reglas de 39.

## De dónde salen los puntos de una regla

Esta es la parte menos habitual. En casi cualquier herramienta, quien escribe una regla le pone también la gravedad: «esto es un 80». Aquí no.

El autor de una regla dice solo su **nivel** (alto, medio o bajo), que decide el estado. Los **puntos** se miden: se pasa la regla por máquinas limpias y se cuenta cuántas veces salta.

- Una regla que saltó 21 veces en 2 148 filas limpias vale 20 puntos: una de cada cien.
- Una regla que no saltó nunca no vale «infinito». Vale lo que el tamaño de la referencia permite afirmar: una entre 2 149, que son 33 puntos.
- Una regla que salta en más de una fila limpia de cada diez es ruido: no da estado ni puntos, solo queda anotada.

Esa última línea es la que más cambia las cosas. La regla clásica del timestomping, `$SI` anterior a `$FN`, salta en un fichero de cada cuatro de un Windows moderno limpio. En [allymacb](/es/tools/allymacb-timestomping-rules/) se queda en 6 puntos, por debajo del mínimo, así que no puntúa.

Y explica una rareza: el techo de una regla sola depende de lo grande que sea la referencia limpia. Por eso una regla que nunca falla vale 33 en faramir (2 148 filas de referencia), 39 en caarea (8 671), 40 en etcdump (10 017) y 56 en allymacb (431 153). No es que allymacb esté más seguro. Es que tiene más ficheros limpios con los que comparar que faramir entradas de persistencia.

## Quién avala

Una regla juzga una fila suelta. Pero una máquina recién instalada hace cada día cosas que, miradas de una en una, son rarísimas: Defender ejecutando un binario desde una carpeta temporal, un instalador dejando miles de ficheros con fechas viejas, una imagen de nube con sudo sin contraseña.

Por eso cada herramienta lleva dentro lo que hicieron máquinas limpias de verdad, y lo que coincide con eso es `habitual` **diga lo que diga la regla**. La regla conserva su frase en `hunt_why`, para que se vea que saltó, pero no suma.

Se ve en una sola pantalla de [etcdump](/es/tools/etcdump-linux-configuration/):

```
[  55] %Leadership = ALL=(ALL) NOPASSWD:ALL    <<< candidate rule LNX-SUDO-NOPASSWD-ALL (medium)
[   4] ubuntu = ALL=(ALL) NOPASSWD:ALL         <<< habitual rule LNX-SUDO-NOPASSWD-ALL (medium)
```

La misma regla, sobre dos líneas que conceden lo mismo. La segunda la trae Ubuntu de fábrica. (Los números entre corchetes son la línea del fichero, no una puntuación.)

## La estadística

masstin no tiene reglas: solo compara. faramir y allymacb tienen las dos cosas, reglas y comparación. caarea y etcdump, hoy, tienen reglas y referencia limpia, sin test estadístico. Donde lo hay, la idea es la misma:

1. Se separa lo que se investiga de lo que sirve de referencia. En masstin, los días de antes de la fecha de inicio. En faramir, las demás máquinas o lo anterior a `--baseline`. En allymacb, lo que el volumen hizo antes.
2. Para cada fila investigada se cuenta cuántas de referencia son al menos igual de raras. De ahí sale `p`.
3. Como se miran miles de filas a la vez, alguna saldrá rara por azar. Se corrige con Benjamini-Hochberg, un método estadístico estándar para ese problema: cuantas más filas se miran a la vez, más rara tiene que ser una para contar. `--alpha` es la proporción de falsos hallazgos que aceptas entre los significativos. Por defecto, 0,05: como mucho, uno de cada veinte.

De ese diseño sale el límite más importante, y es el mismo en las tres que tienen test estadístico (masstin, faramir y allymacb): **sin referencia no hay estadística**. Con `N` filas o días de referencia, nada puede ser más raro que uno entre `N + 1`. El laboratorio tiene un solo día de actividad antes del incidente, y por eso su hunt estadístico da poco y con ruido, mientras que las reglas, que no necesitan pasado, aciertan.

El detalle de cómo lo hace masstin está en [graph-hunt](/es/tools/masstin-graph-hunt/).

## Cómo se lee `hunt_why`

La tercera columna explica las otras dos, siempre en el mismo orden: primero las reglas, de la más fuerte a la más débil; luego las palabras de la estadística.

```
rule H1009 (high): Script run from a user-writable folder [T1059];
rule H3001 (high): Persistence from a scratch folder [T1547]; on 2 of 5 hosts
```

Cada regla empieza por `rule`, su identificador y su nivel. Para quedarse solo con lo que dijeron las reglas, se filtra por `rule `. Para quedarse solo con la estadística, por su ausencia.

## Lo que la escala no dice

- **No dice que algo sea malo.** Un 78 es «esto casi nunca pasa en una máquina normal». El administrador que instala una herramienta rara una vez al año también saca un 78.
- **No dice que lo demás sea bueno.** Un atacante que usa lo mismo que usan los administradores de esa red, a las mismas horas y desde las mismas máquinas, es `habitual`.
- **Depende de la referencia.** Las máquinas limpias que hay detrás son pocas y de laboratorio: Windows Server 2016 y Ubuntu 22.04. En otro sistema, o en una red con mucho software propio, habrá más ruido. Varias herramientas dejan medir una referencia propia, y merece la pena.

Lo que sí hace es ordenar. Seis mil entradas de persistencia o un millón y medio de ficheros no se leen; cien filas ordenadas por rareza, con el motivo escrito al lado, sí.
