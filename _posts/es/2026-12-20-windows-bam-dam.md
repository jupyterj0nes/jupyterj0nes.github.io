---
layout: post
title: "BAM y DAM: última ejecución por usuario en el hive SYSTEM"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 50
lang: es
ref: windows-bam-dam
tags: [windows, bam, ejecucion, artefactos]
description: "Página de referencia de BAM y DAM: las claves de registro según la versión de Windows 10, el contenido de cada valor, el significado del timestamp y cómo pasar del SID al usuario."
comments: true
---

BAM (Background Activity Moderator) y DAM (Desktop Activity Moderator) son dos servicios de Windows que controlan la actividad de las aplicaciones. Para hacerlo guardan, por usuario, la lista de programas que se ejecutaron y la hora de la última ejecución. La pregunta que responden es: **¿qué ejecutable lanzó este usuario, desde qué ruta completa y cuándo fue la última vez?**

## Dónde está

En el hive SYSTEM (`C:\Windows\System32\config\SYSTEM`), desde Windows 10 versión 1709:

| Versión de Windows 10 | Clave |
|-----------------------|-------|
| 1809 y posteriores, Windows 11 | `HKLM\SYSTEM\CurrentControlSet\Services\bam\State\UserSettings\<SID>` |
| 1709 y 1803 | `HKLM\SYSTEM\CurrentControlSet\Services\bam\UserSettings\<SID>` |

DAM usa la misma estructura bajo `Services\dam\...`.

En un hive offline, sustituye `CurrentControlSet` por el control set activo (`ControlSet001` casi siempre; la clave `Select` indica cuál).

Hay una subclave por usuario, con el **SID** del usuario como nombre. Los datos están en el hive del equipo, no en el del usuario: se conservan aunque se borre el perfil.

## Qué registra

Cada valor dentro de una clave `<SID>` es un programa:

| Parte | Contenido |
|-------|-----------|
| Nombre del valor | El programa. En un ejecutable clásico, la ruta completa en forma de dispositivo: `\Device\HarddiskVolume3\Users\alice\Downloads\update.exe`. En una app empaquetada, el nombre de familia del paquete |
| Dato del valor | Binario. Los primeros 8 bytes son un FILETIME en UTC: la **última ejecución** de ese programa por ese usuario |
| Nombre de la clave | SID del usuario |

En cada clave hay dos valores que no son programas: `Version` y `SequenceNumber`.

La ruta usa el dispositivo del volumen (`\Device\HarddiskVolumeN`) en lugar de la letra de unidad. Para saber qué letra era, relaciona el número de volumen con los volúmenes del equipo.

Hay un valor por programa y usuario. Una ejecución nueva sobrescribe la hora. BAM no tiene contador ni historial de ejecuciones anteriores.

## Qué puedes afirmar y qué no

Puedes afirmar:

- El programa de esa ruta completa se ejecutó con la cuenta de ese SID. BAM registra procesos que se ejecutaron; una fila es evidencia de ejecución.
- La hora de la última ejecución que conoce BAM, en UTC.
- La cuenta, también en cuentas de sistema: `S-1-5-18` es SYSTEM, `S-1-5-19` LOCAL SERVICE, `S-1-5-20` NETWORK SERVICE.

No puedes afirmar:

- Cuántas veces se ejecutó ni cuándo lo hizo antes de la última vez.
- La línea de comandos, el proceso padre o el hash.
- Que un programa que no aparece no se ejecutó. BAM no conserva todos los procesos y Windows elimina las entradas antiguas. La ausencia no prueba nada.

Qué le afecta:

- Las claves están en el hive SYSTEM. Editarlas requiere permisos de administrador, y un atacante que los tenga puede borrar valores.
- Un valor borrado puede quedar en una celda liberada del hive y en los transaction logs (`SYSTEM.LOG1`, `SYSTEM.LOG2`). Recógelos junto con el hive.
- Las Volume Shadow Copies guardan estados anteriores de la clave, con horas de «última ejecución» anteriores de los mismos programas.

## Ejemplo comentado

Dos filas tal como las escribe caarea (valores inventados):

```csv
"2026-11-03T09:12:50.412775Z","WS01","registry:bam",0,"live","S-1-5-21-1111111111-2222222222-3333333333-1001","","\Device\HarddiskVolume3\Users\alice\Downloads\update.exe","","S-1-5-21-1111111111-2222222222-3333333333-1001","",0,"Key: ControlSet001\Services\bam\State\UserSettings\S-1-5-21-1111111111-2222222222-3333333333-1001","Windows/System32/config/SYSTEM",,,,,
"2026-11-03T09:13:02.088120Z","WS01","registry:bam",0,"live","NT AUTHORITY\SYSTEM","","\Device\HarddiskVolume3\Windows\Temp\svc_update.exe","","NT AUTHORITY\SYSTEM","",0,"Key: ControlSet001\Services\bam\State\UserSettings\S-1-5-18","Windows/System32/config/SYSTEM",,,,,
```

Cómo leerlas:

- Primera fila. `update.exe`, en la carpeta Downloads de alice, se ejecutó a las 09:12:50 UTC con la cuenta cuyo SID termina en `-1001`. Las columnas de usuario llevan el SID. Para obtener el nombre, busca el SID en el hive SOFTWARE: `Microsoft\Windows NT\CurrentVersion\ProfileList\<SID>`, valor `ProfileImagePath` (`C:\Users\alice`).
- Segunda fila. Doce segundos después, `svc_update.exe` se ejecutó desde `C:\Windows\Temp` como SYSTEM. Un ejecutable en una carpeta temporal que corre como SYSTEM justo después de que un usuario lance un fichero descargado es una secuencia que hay que investigar: busca la instalación de un servicio (7045) o una tarea programada entre las dos horas.
- `commandline` lleva la clave de registro de la que salió la fila. Indica si era `bam` o `dam` y el formato (`State\UserSettings` o `UserSettings`).
- `parentprocessname` va vacío: BAM no registra quién lanzó el proceso.

Si la misma ruta aparece en UserAssist a las 09:12:51, los dos artefactos describen el mismo arranque: UserAssist dice que se abrió desde Explorer y BAM da la ruta completa de dispositivo.

## Cómo lo lee caarea

[caarea](/es/tools/caarea-execution/) abre el hive SYSTEM, aplica sus transaction logs, localiza el control set actual y lee las cuatro ubicaciones posibles (`bam` y `dam`, con y sin `State`). Escribe una fila por cada valor cuyo dato empieza por un FILETIME válido. El valor de `artifact` es `registry:bam` o `registry:dam`.

Los SID conocidos se escriben con su nombre (`NT AUTHORITY\SYSTEM`). Los demás SID se escriben tal cual cuando el hive no contiene el perfil que les corresponde.

Los valores recuperados de celdas liberadas del hive llevan el estado `deleted`, así que puedes filtrarlos con la columna `state`.

```bash
caarea -d <carpeta> -o timeline.csv
```

## Referencia rápida

| Dato | Valor |
|------|-------|
| Hive | `C:\Windows\System32\config\SYSTEM` |
| Clave (1809+) | `ControlSet00N\Services\bam\State\UserSettings\<SID>` |
| Clave (1709, 1803) | `ControlSet00N\Services\bam\UserSettings\<SID>` |
| DAM | Misma estructura bajo `Services\dam` |
| Disponible desde | Windows 10 versión 1709 |
| Nombre del valor | Ruta completa del ejecutable (`\Device\HarddiskVolumeN\...`) |
| Timestamp | Primeros 8 bytes del dato: FILETIME, UTC, última ejecución |
| Prueba ejecución | Sí |
| Usuario | SID en el nombre de la clave |
| `artifact` en caarea | `registry:bam`, `registry:dam` |
