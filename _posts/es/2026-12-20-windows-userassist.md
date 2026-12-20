---
layout: post
title: "UserAssist: programas que un usuario abrió desde el escritorio"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 40
lang: es
ref: windows-userassist
tags: [windows, userassist, ejecucion, artefactos]
description: "Página de referencia de UserAssist: la clave de registro, los nombres en ROT13, el contador de ejecuciones, el tiempo de foco y la última ejecución, y qué permite afirmar una fila."
comments: true
---

UserAssist es una clave de registro donde Explorer cuenta los programas y accesos directos que un usuario abre desde el entorno gráfico. La pregunta que responde es: **¿qué programas abrió este usuario a mano desde el escritorio, cuántas veces y cuándo fue la última?**

## Dónde está

En el hive de cada usuario, `C:\Users\<usuario>\NTUSER.DAT`:

```
Software\Microsoft\Windows\CurrentVersion\Explorer\UserAssist\{GUID}\Count
```

Hay varias subclaves `{GUID}`. En Windows 7 y posteriores importan dos:

| GUID | Contenido |
|------|-----------|
| `{CEBFF5CD-ACE2-4F4F-9178-9926F41749EA}` | Ejecutables que se abrieron |
| `{F4E57C4B-2036-45F0-A9AB-443BCFE33D9F}` | Accesos directos (`.lnk`) usados para abrir un programa |

Cada valor bajo `Count` es un programa o un acceso directo. El nombre del valor es la ruta, codificada en **ROT13**: cada letra se sustituye por la que está 13 posiciones más adelante en el alfabeto; los dígitos y los símbolos no cambian. Ejemplo: `P:\Hfref\nyvpr\Qbjaybnqf\hcqngr.rkr` se decodifica como `C:\Users\alice\Downloads\update.exe`.

Las rutas dentro de carpetas del sistema empiezan por un GUID de carpeta conocida en lugar de una letra de unidad. `{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\cmd.exe` es `cmd.exe` en la carpeta `System32`.

El formato lo documentó públicamente Didier Stevens.

## Qué registra

El dato del valor es un registro binario. En Windows 7 y posteriores ocupa 72 bytes:

| Offset | Tamaño | Campo | Significado |
|--------|--------|-------|-------------|
| 4 | 4 | Contador de ejecuciones | Veces que el programa se abrió desde el entorno gráfico |
| 8 | 4 | Contador de foco | Veces que su ventana recibió el foco |
| 12 | 4 | Tiempo de foco | Tiempo total con el foco, en milisegundos |
| 60 | 8 | Última ejecución | FILETIME, UTC, de la última vez que se abrió |

En Windows XP el registro ocupa 16 bytes: el contador en el offset 4 (empieza en 5, así que hay que restar 5) y la última ejecución en el offset 8. No tiene campos de foco.

Hay un registro por programa. Solo se conserva la hora de la **última** ejecución; las anteriores se sobrescriben.

## Qué puedes afirmar y qué no

Puedes afirmar:

- El usuario dueño del hive abrió ese programa a través de Explorer: doble clic, menú Inicio, barra de tareas, un acceso directo del escritorio. Es una ejecución con un usuario delante de la pantalla, o en una sesión interactiva como RDP.
- La hora de la última vez que lo abrió, en UTC.
- Cuántas veces lo abrió de esta forma y cuánto tiempo tuvo el foco su ventana.

No puedes afirmar:

- Que un programa que **no** aparece no se ejecutó. Los programas lanzados desde `cmd.exe`, PowerShell, un servicio, una tarea programada o una herramienta de ejecución remota no pasan por Explorer y no dejan entrada.
- Las horas de las ejecuciones anteriores a la última.
- Los argumentos de la línea de comandos.

Qué le afecta:

- La clave pertenece al usuario. Cualquier proceso que corra con ese usuario puede borrar o editar los valores.
- Los datos están en `NTUSER.DAT`. Si se borra el perfil, el artefacto desaparece con él. Busca copias del hive en las Volume Shadow Copies.
- Algunos valores tienen contador y no tienen hora de última ejecución. No dan un punto en el tiempo.

## Ejemplo comentado

Tres filas tal como las escribe caarea (valores inventados):

```csv
"2026-11-03T09:12:51.337000Z","WS01","registry:userassist",0,"live","alice","","C:\Users\alice\Downloads\update.exe","explorer.exe","alice","",0,"RunCount: 1, FocusCount: Some(0), FocusMs: Some(0)","Users/alice/NTUSER.DAT",,,,,
"2026-11-03T09:13:20.904000Z","WS01","registry:userassist",0,"live","alice","","{System}\cmd.exe","explorer.exe","alice","",0,"RunCount: 14, FocusCount: Some(22), FocusMs: Some(483120)","Users/alice/NTUSER.DAT",,,,,
"2026-11-03T09:13:20.904000Z","WS01","registry:userassist",0,"live","alice","","{User Pinned}\TaskBar\Command Prompt.lnk","explorer.exe","alice","",0,"RunCount: 9, FocusCount: Some(0), FocusMs: Some(0)","Users/alice/NTUSER.DAT",,,,,
```

Cómo leerlas:

- Primera fila. alice abrió `update.exe` desde su carpeta Downloads a las 09:12:51 UTC. `RunCount: 1` indica que fue la única vez. Un tiempo de foco de 0 indica que Windows no contó tiempo con su ventana en primer plano. En un fichero recién descargado, es una fila que hay que seguir.
- Segunda fila. alice abrió `cmd.exe` de `System32` 14 veces desde el entorno gráfico; la última, a las 09:13:20. Sus ventanas tuvieron el foco 22 veces, 483.120 ms en total (unos 8 minutos). Las 13 ejecuciones anteriores no tienen hora aquí.
- Tercera fila. El mismo momento visto desde el acceso directo: alice pulsó el acceso directo de Command Prompt anclado en la barra de tareas. El ejecutable y el acceso directo se cuentan en valores distintos, así que el mismo clic produce dos filas.
- `parentprocessname` es siempre `explorer.exe`: es el componente que registró el arranque.

## Cómo lo lee caarea

[caarea](/es/tools/caarea-execution/) abre cada `NTUSER.DAT`, aplica sus transaction logs, recorre todas las claves `{GUID}\Count`, decodifica los nombres en ROT13 y lee los registros de 72 y de 16 bytes. Escribe una fila por cada valor que tiene hora de última ejecución, con `artifact` = `registry:userassist`. Los valores sin esa hora no se escriben.

Los GUID de carpeta conocida al principio de una ruta se sustituyen por su nombre entre llaves: `{System}`, `{SystemX86}`, `{ProgramFiles}`, `{ProgramFilesX86}`, `{ProgramFilesX64}`, `{Windows}`, `{User Pinned}`, `{Common Programs}`, `{Programs}`. Un GUID que no está en esa lista se deja tal cual.

El usuario sale de la ubicación del hive (`Users\<nombre>\NTUSER.DAT`) o de su nombre de fichero (`<nombre>_NTUSER.DAT`).

```bash
caarea -d <carpeta> -o timeline.csv
```

## Referencia rápida

| Dato | Valor |
|------|-------|
| Hive | `C:\Users\<usuario>\NTUSER.DAT` |
| Clave | `Software\Microsoft\Windows\CurrentVersion\Explorer\UserAssist\{GUID}\Count` |
| Nombres de valor | ROT13 |
| Timestamp | Última vez que se abrió desde el entorno gráfico, FILETIME, UTC |
| Contadores | Ejecuciones, veces con foco, tiempo de foco (ms) |
| Prueba ejecución | Sí, iniciada por ese usuario a través de Explorer |
| No ve | Línea de comandos, servicios, tareas, ejecución remota |
| `artifact` en caarea | `registry:userassist` |
