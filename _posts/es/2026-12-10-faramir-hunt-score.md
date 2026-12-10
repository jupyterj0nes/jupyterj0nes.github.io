---
layout: post
title: "faramir: de dónde sale la puntuación de una persistencia"
short: "faramir: de dónde sale la puntuación"
date: 2026-12-10 18:00:00 +0100
category: tools
section: faramir
order: 12
lang: es
ref: tool-faramir-hunt-score
tags: [faramir, persistencia, hunt, hunt_score, reglas, dfir]
description: "Cómo calcula faramir el hunt_score de cada persistencia: qué aporta cada regla, qué aporta el test estadístico, cómo se combinan, cómo pedirle el desglose de una fila concreta y cómo apagar o cambiar reglas."
comments: true
image: /assets/images/social/faramir.png
---
faramir pone un número de 0 a 100 al lado de cada persistencia que encuentra. Un número sin explicación no sirve para decidir nada, así que este artículo cuenta de dónde sale, cómo pedirle a faramir el desglose de una fila concreta y cómo cambiar las reglas cuando no encajan con tu red.

## La cuenta

```
hunt_score = el mayor de    A) las reglas que saltaron, sumadas
                            B) el test estadístico
                            (nunca los dos sumados; 100 como mucho)
```

El número mide **lo rara que es la entrada, no lo maliciosa que es**. Cada diez puntos, diez veces más rara: 10 es una fila limpia de cada diez, 20 una de cada cien, 30 una de cada mil.

Al lado del número va el estado (`significant`, `candidate`, `habitual`, `baseline`, `not_evaluated`) y, en `hunt_why`, el motivo escrito.

## A) Las reglas

Cada regla mira un hecho de la entrada: su comando, su carpeta o su nombre. El nivel de la regla decide el estado. Los puntos no los elige nadie: se miden contando cuántas veces salta esa regla en máquinas limpias.

| Nivel | Ejemplos | Puntos | Estado que da |
|---|---|---|---|
| alto | PowerShell codificado, `mshta http://…`, un nombre del sistema fuera de su carpeta, un shell inverso, `ld.so.preload` | 33 en Windows y 29 en Linux si nunca saltó en una máquina limpia | `significant` |
| medio | PowerShell con ventana oculta, una herramienta de acceso remoto, un cron cada minuto, un script en una carpeta donde no se instala nada | Lo mismo si nunca saltó; de 23 a 30 si algunas filas limpias la muestran | `candidate` |
| bajo | Ya no está en el sistema, nombre con pinta de aleatorio, se ejecuta desde AppData | Medidos igual: de 18 a 33 | Por sí sola no cambia el estado que dio el test u otra regla |

¿Por qué 33 y no 100? Porque la referencia limpia de Windows tiene 2 148 filas. Si una regla no saltó en ninguna, lo único que se puede afirmar es «menos de una entre 2 149», y eso son 33 puntos. Con una referencia más grande, el techo subiría.

**Cómo se suman.** Dos reglas que miran hechos distintos se suman. Esta tarea programada:

```
powershell.exe -ExecutionPolicy Bypass -WindowStyle Hidden -File "D:\jobs\sync.ps1"
```

lleva dos: la ventana oculta con la política saltada (33) y el script en una carpeta donde no se instala nada (33). Total, 66.

Las reglas que miran el mismo hecho cuentan una vez. Un script de SYSTEM en AppData dispara tres reglas («script en carpeta de usuario», «SYSTEM desde carpeta de usuario», «se ejecuta desde AppData»), pero las tres dicen lo mismo, que está en AppData. Vale lo que la más fuerte: 33, no 99.

## B) El test estadístico

Necesita algo con lo que comparar: una fecha de inicio de la investigación (`--baseline`) o varias máquinas en el caso. Sin ninguna de las dos está apagado, y todo sale de las reglas. Es lo que pasa cuando lees un solo equipo.

Cuando funciona, hace cuatro preguntas a cada fila, siempre frente a las demás filas de su misma técnica:

| Pregunta | Pesa mucho cuando |
|---|---|
| ¿Cuántas entradas viven en este tipo de carpeta? | Es el único servicio en `ProgramData` entre 1 200 |
| ¿Cuántas tienen un nombre con esta forma? | Es la única con un nombre de letras y números al azar |
| ¿En cuántas máquinas está esta misma entrada? | Está en 1 de 40; nada si está en todas |
| ¿Se escribieron varias técnicas en esa máquina en el mismo minuto? | Aparecen juntas una clave Run, una tarea y un servicio |

Las cuatro respuestas se juntan en una cifra y esa cifra se compara con las filas de referencia: 13 puntos si una de cada veinte es igual de rara, 20 si una de cada cien, 30 si una de cada mil. Con N filas de referencia nunca puede decir más que «una entre N + 1».

## Lo que deja una fila en 0

Estas entradas valen 0, salte la regla que salte:

| La entrada | Estado |
|---|---|
| está en las máquinas limpias de referencia que faramir lleva dentro, o en tu CSV de `--known-good` | `habitual` |
| viene de fábrica con el sistema (y no saltó una regla alta) | `habitual` |
| está en varias máquinas del caso | `habitual` |
| se escribió antes de la fecha de `--baseline` | `baseline` |

## Pregúntaselo a la fila

No hace falta hacer la cuenta a mano. En la ventana, al seleccionar una fila, al lado de su puntuación hay un botón **Why this score?** que abre el desglose; también es la primera opción del clic derecho sobre cualquier fila. Desde la línea de comandos es `--why` con el número de la fila en la timeline del caso:

```
faramir --case incidente-4711 --why 12
```

```
Row 12 · 2026-06-07 02:59:50.731 · WS01 · windows:persistence:scheduled_task
powershell.exe -ExecutionPolicy Bypass -WindowStyle Hidden -File "D:\jobs\sync.ps1"

candidate, 66 point(s)

Rules that fired (points: how rare each is on clean Windows machines)
   +33  H1027 (medium)  Script run from a folder no program is installed in  [T1059]
   +33  H1002 (medium)  PowerShell with hidden window or policy bypass  [T1059.001]
  rules: 33 + 33 = 66

Statistical test: did not judge this row (it needs --baseline or several hosts, and a row put to it)

66 points, all from the rules: the statistical test did not judge this row.
```

Una regla que no suma aparece con `+0` y el motivo: porque mira el mismo hecho que otra más fuerte, porque en ese sistema es ruido, o porque la fila es `habitual`. Si el test habló, sus puntos salen al lado de los de las reglas y se ve cuál de los dos manda.

El desglose se calcula con las columnas del hunt de la propia fila, sin volver a leer la evidencia. Una timeline escrita hace un mes se explica igual.

## Ajustarlo a tu red

`--rules` lista las reglas con su identificador, su nivel y lo que vale cada una en Windows y en Linux. Con `--rule` se cambia lo que el hunt hace con una:

```
faramir --rules
faramir --case incidente-4711 --rule H1002=off
faramir --case incidente-4711 --rule H1027=high
faramir --case incidente-4711 --rule H1027=default
faramir --case incidente-4711 --rule none
```

| Ajuste | Qué hace |
|---|---|
| `off` | La regla no se ejecuta: no deja frase en `hunt_why`, no suma puntos y no da estado |
| `high` | La fila donde salte es `significant` |
| `medium` | La fila donde salte es `candidate` |
| `low` | Suma sus puntos y por sí sola no cambia el estado |
| `default` | El nivel que trae el catálogo |
| `none` | Olvida todos los ajustes |

Los ajustes se guardan con el caso y el hunt se repite sobre las filas ya leídas, sin volver a leer la evidencia. En la ventana están en las opciones del caso, en **Edit the rules…**. Una fila cuya regla tiene el nivel cambiado lo dice: `H1027 (high, medium by default)`.

Se puede cambiar el nivel porque es una afirmación sobre tu red: una herramienta de acceso remoto es `candidate` en general y puede no ser nada donde es la que usa soporte. Los puntos no se pueden cambiar, y es a propósito: son una medida de rareza en máquinas limpias. Con un número puesto a mano, un 33 dejaría de significar «una fila limpia entre dos mil».

## Lo que el número no dice

- **No dice que algo sea malo.** Un 66 es «esto casi nunca se ve en una máquina limpia». La tarea que monta un administrador con un script propio y la ventana oculta saca lo mismo que la de un atacante. La decisión es tuya, en la columna `verdict`.
- **No dice que lo demás sea bueno.** Un implante con el nombre de un fichero de Windows, en la carpeta de Windows, es `habitual`.
- **Depende de la referencia.** Las máquinas limpias que hay detrás son servidores de laboratorio. En un equipo de trabajo con años de programas instalados habrá más ruido, y para eso están `--known-good` y `--rule`.

La misma escala la usan las demás herramientas de la familia; lo común a todas está en [cómo se calcula la puntuación del hunt](/es/tools/hunt-score-across-tools/). El detalle de cada regla de faramir y lo que se midió con cada una está en la [documentación del hunt](https://github.com/jupyterj0nes/faramir/blob/main/docs/hunting.md).
