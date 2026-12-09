---
layout: post
title: "faramir contra evidencia pública: qué encontró y qué se le escapó"
short: "faramir sobre imágenes públicas: aciertos y fallos"
date: 2026-12-08 16:30:00 +0100
category: tools
section: faramir
order: 30
lang: es
ref: tool-faramir-public-evidence
tags: [faramir, persistencia, hunt, validacion, szechuan-sauce, wannacry, linux, dfir]
description: "faramir pasado por seis imágenes públicas de máquinas comprometidas cuyas respuestas están publicadas: qué marcó el hunt, dónde se equivocó y qué cambiaron esas pasadas en sus reglas."
comments: true
image: /assets/images/social/faramir.png
---
Una herramienta que dice "mira aquí" hay que probarla con evidencia cuya respuesta haya escrito otro. Así que cogí seis imágenes y triages públicos de máquinas comprometidas, pasé faramir por cada una sin más opción que el fichero y comparé lo que marcaba con las respuestas publicadas. Esto es lo que salió, fallos incluidos.

## El método

Un comando por evidencia y nada más: sin fecha de línea base, sin lista de entradas conocidas, un equipo cada vez. Es la forma más difícil de usarlo, porque el test estadístico necesita varios equipos o una fecha y aquí está apagado, así que todo depende de las reglas y de las referencias limpias que lleva dentro.

```
faramir -f 20200918_0347_CDrive.E01 -o dc01.csv
```

"Marcada" significa aquí los dos estados que piden que lo mires: `significant` y `candidate`.

## La primera pasada fue una cura de humildad

En [The Stolen Szechuan Sauce](https://dfirmadness.com/the-stolen-szechuan-sauce/), el caso que DFIR Madness publica con sus respuestas, el atacante instala un servicio, `coreupdater`, cuyo programa es `C:\Windows\System32\coreupdater.exe`. faramir lo listó. Y al lado escribió `habitual`: "carpeta de Windows de fábrica".

Era una regla mía y estaba mal. Había razonado que un servicio en System32 es del sistema. Pero quien instala un servicio es administrador, y un administrador escribe en System32. La carpeta no dice nada.

Lo que sí dice algo es el nombre. Windows no trae ningún `coreupdater.exe`. Así que faramir lleva ahora los nombres de los programas, bibliotecas y drivers de instalaciones limpias de Windows 8 a 11 y de Server 2012 R2 a 2025: 12.115 nombres, sacados de los listados de ficheros que Andrew Rathbun publica como [VanillaWindowsReference](https://github.com/AndrewRathbun/VanillaWindowsReference). La carpeta del sistema avala un fichero que Windows trae con ese nombre, y nada más.

## Qué encuentra ahora

| Evidencia pública | Filas | Marcadas | De la intrusión |
|---|---|---|---|
| The Stolen Szechuan Sauce, controlador de dominio (Server 2012 R2) | 797 | 6 | 5 |
| El mismo caso, el equipo de escritorio (Windows 10) | 1.506 | 7 | 3 |
| [Triage KAPE de un equipo con WannaCry](https://github.com/cado-security/kape-wannacry) (Cado Security) | 1.182 | 6 | 1 |
| [Clúster HDFS comprometido](https://github.com/ashemery/LinuxForensics) (Ali Hadi), el maestro, Ubuntu 16.04 | 1.346 | 10 | 2 |
| [Servidor web comprometido](https://github.com/ashemery/LinuxForensics) (Ali Hadi), Ubuntu 14.04 | 340 | 14 | 0 |
| [Caso SysInternals](https://archive.org/details/sysinternals-case) (Ali Hadi), Windows 10 | 1.434 | 21 | 1 |

En el controlador de dominio, seis filas de 797:

- El valor Run que arranca un PowerShell oculto que lee su carga de otra clave del registro. `significant`, 96 puntos.
- Tres servicios con la forma `cmd.exe /c echo pmhrio > \\.\pipe\pmhrio`. Es el `getsystem` de Meterpreter: instala un servicio para hacerse SYSTEM y lo borra al momento. Ya no están en la lista de servicios. faramir los saca del registro de eventos y de una clave borrada del hive SYSTEM. `significant`, 53 cada uno.
- `coreupdater.exe`, ahora `candidate`: en una carpeta del sistema con un nombre que Windows no trae.
- La sexta no es del atacante: es el driver de la herramienta con la que se adquirió la imagen, un servicio que corre desde `Temp`. Es cierto y es inofensivo, y prefiero verlo.

Este es ese controlador de dominio en la ventana, con las seis evidencias en un mismo caso. Con varias máquinas se enciende el test estadístico y las puntuaciones se mueven un poco (el valor Run tiene aquí 99, y hay más filas candidatas), pero lo que encabeza cada tesela es la misma lista:

[![El controlador de dominio de The Stolen Szechuan Sauce en el explorador de faramir: los tres servicios de tubería con nombre y coreupdater.exe arriba en la tesela de servicios, el PowerShell oculto arriba en las claves Run](/assets/images/faramir/explorer-host.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/faramir/explorer-host.webp)

Los servicios de tubería con nombre, con las reglas que han hablado:

{% include clip.html tool="faramir" name="s404-services" %}

El valor Run que arranca el PowerShell oculto:

{% include clip.html tool="faramir" name="s405-run-key" %}

Y `coreupdater`, buscado en la tabla: el mismo servicio en las dos máquinas, con quince minutos de diferencia.

{% include clip.html tool="faramir" name="s503-search" %}

Cómo se llega a esas pantallas desde la evidencia está en [la ventana, paso a paso](/es/tools/faramir-window/).

Solo con los hives del registro de las dos máquinas, sin el disco, todo lo marcado es de la intrusión: cuatro filas en el controlador y dos en el escritorio.

En el triage de WannaCry, el valor Run de `tasksche.exe`, en una carpeta del escritorio, es la primera fila por puntuación. En el maestro del HDFS, la unidad `cluster.service`, que mantiene en marcha una web shell en PHP con `/usr/bin/env php`, es candidata, y también lo es el fichero de intercambio que dejó el editor al escribirla: borrado, y todavía en el journal de ext4 con su fecha.

En el caso SysInternals, el servicio que instala la herramienta falsa, `c:\Windows\vmtoolsIO.exe`, es candidato por la misma razón que `coreupdater.exe`. Viene acompañado de veinte filas que no son del intruso: alguien desinstaló de esa máquina las herramientas de la máquina virtual, y lo que deja un producto desinstalado ya no está y nadie lo avala. La primera pasada dio 61, cinco de ellas `significant`; la mayoría eran los registros que Windows Installer guarda de cada fichero de un producto, que nombran un fichero y no arrancan nada.

## Qué se le escapa

El servidor web es un fallo. El intruso volvía por cuentas: un usuario nuevo, y una shell y `sudo` para la cuenta `mail`. faramir no lista cuentas en Linux, salvo las de UID 0. Lo que enseña es un rastro: `/etc/passwd` se reescribió dos veces el día de la intrusión, y el journal conserva las dos versiones. Eso es una pista, no un hallazgo, y lo cuento como cero.

Hay un segundo límite que conviene decir. Un nombre es un nombre: un programa llamado `svchost.exe` puesto en System32 pasa, como pasa por cualquier cosa que no lea el fichero.

Y seis evidencias son pocas. Tres de las reglas que saltan en esa tabla se escribieron después de ver estos casos. La tabla dice que faramir encuentra estos; no dice cuántas veces encontrará el siguiente.

## Qué cambiaron las pasadas

Además de la lista de nombres, cada uno de estos cambios salió de una fila que estaba mal:

- Las reglas que leen el mismo hecho cuentan una vez. Un script ejecutado como SYSTEM desde `AppData` hacía saltar tres reglas, las tres ciertas por la carpeta, y sus puntos sumaban 66. Es una sola evidencia: 33.
- Una regla del firewall, una frase que menciona `dnscmd.exe`, la forma de desinstalar un producto: valores que nombran un fichero y no ejecutan nada salían como persistencia borrada. En los hives del escritorio las candidatas pasaron de 63 a una.
- Las copias de servicios por usuario que Windows 10 borra en cada cierre de sesión, los ficheros que deja `dpkg` mientras instala, las entradas de OneDrive en cada perfil: se dicen, y ya no se marcan.
- `sh -ec` en Linux se leía como el comando codificado de PowerShell.
- Las dos imágenes Linux no se leían al principio: un journal de ext4 de un tipo antiguo que no se había reproducido. Ahora se leen tal como están en disco.

Los pesos se volvieron a medir sobre las máquinas limpias de referencia con las reglas de hoy, y el método entero, con sus fuentes, está en [la página del hunt](https://github.com/jupyterj0nes/faramir/blob/main/docs/hunting.md).

Gracias a DFIR Madness, Ali Hadi, Cado Security y Andrew Rathbun por publicar evidencia y referencias con las que cualquiera puede poner a prueba una herramienta.
