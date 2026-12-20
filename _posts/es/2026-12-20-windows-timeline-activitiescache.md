---
layout: post
title: "Windows Timeline (ActivitiesCache.db): aplicaciones abiertas y tiempo en primer plano"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 100
lang: es
ref: windows-timeline-activitiescache
tags: [windows, timeline, ejecucion, artefactos]
description: "Página de referencia de la base de datos de Windows Timeline, ActivitiesCache.db: dónde está, las columnas que importan, los tipos de actividad, qué significan las horas y qué prueba una fila."
comments: true
---

Windows Timeline es el historial de actividad de una cuenta de usuario. Windows registra qué aplicación abrió el usuario, con qué documento o dirección, y cuánto tiempo estuvo la aplicación en primer plano. Lo guarda en una base de datos SQLite. La pregunta que responde es: **¿qué aplicaciones usó esta cuenta de forma interactiva, con qué contenido y durante cuánto tiempo?**

## Dónde está

```
C:\Users\<usuario>\AppData\Local\ConnectedDevicesPlatform\<carpeta de cuenta>\ActivitiesCache.db
C:\Users\<usuario>\AppData\Local\ConnectedDevicesPlatform\<carpeta de cuenta>\ActivitiesCache.db-wal
C:\Users\<usuario>\AppData\Local\ConnectedDevicesPlatform\<carpeta de cuenta>\ActivitiesCache.db-shm
```

La base de datos existe desde Windows 10 versión 1803. La `<carpeta de cuenta>` depende del tipo de cuenta. En una cuenta local es `L.<usuario>`. En una cuenta Microsoft o una cuenta profesional es un identificador de esa cuenta. Un perfil puede tener más de una carpeta.

Recoge el fichero `-wal` junto con la base de datos. SQLite escribe primero los cambios más recientes en el write-ahead log; sin él pierdes la actividad más reciente.

## Qué registra

La tabla principal es `Activity`. Una segunda tabla, `ActivityOperation`, contiene los cambios en cola para sincronizar; puede conservar filas que ya no están en `Activity`.

| Columna | Significado |
|---------|-------------|
| `Id` | Identificador de la actividad |
| `AppId` | Lista JSON que nombra la aplicación de varias formas. La forma `x_exe_path` es la ruta del ejecutable; `packageId` es el paquete de una app de la Store |
| `ActivityType` | Tipo de actividad, un número (ver abajo) |
| `StartTime` | Inicio de la actividad. Tiempo Unix en segundos, UTC |
| `EndTime` | Fin de la actividad, mismo formato. Puede ser 0 |
| `Payload` | JSON con los detalles: `displayText`, `appDisplayName`, `contentUri`, `activationUri`, `activeDurationSeconds` |

Tipos de actividad que se usan aquí:

| `ActivityType` | Significado |
|----------------|-------------|
| 5 | El usuario abrió una aplicación o un documento |
| 6 | La aplicación tuvo el foco; `activeDurationSeconds`, en el payload, es el tiempo con el foco |
| 10 | Se copió contenido al portapapeles |
| 16 | Acción de copiar o pegar |

La ruta de `AppId` empieza muchas veces por un GUID de carpeta conocida en lugar de una letra de unidad. `{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\notepad.exe` es `notepad.exe` en `System32`.

## Qué puedes afirmar y qué no

Puedes afirmar:

- La cuenta usó esa aplicación de forma interactiva. Una fila de tipo 5 o de tipo 6 corresponde a una ventana que el usuario abrió o tuvo delante. Es evidencia de ejecución **y** de que una persona usaba el programa.
- Cuándo empezó la actividad y, con el tipo 6, cuántos segundos tuvo el foco la aplicación.
- Qué documento o dirección se abrió, cuando el payload tiene `displayText` o `contentUri`.

No puedes afirmar:

- Nada sobre programas sin ventana: servicios, tareas programadas, herramientas de consola lanzadas por otro proceso. Timeline no los ve.
- Que la actividad ocurrió en este equipo, sin comprobarlo. Cuando la cuenta sincroniza su historial de actividad, la base de datos puede contener actividades de otros dispositivos de la misma cuenta.
- La línea de comandos ni el proceso padre.

Qué le afecta:

- La retención es de unos 30 días. Las actividades más antiguas se eliminan.
- El usuario puede desactivar el historial de actividad, y puede borrarlo, desde la configuración de privacidad de Windows. Una directiva de grupo puede desactivarlo en todo el equipo.
- El fichero es del usuario. Un proceso de ese usuario puede borrarlo.
- La base de datos puede estar vacía o no existir. Eso no significa que el usuario no hiciera nada.

## Ejemplo comentado

Tres filas tal como las escribe caarea (valores inventados):

```csv
"2026-11-03T09:21:40.000000Z","WS01","timeline:activity",0,"live","","","{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\notepad.exe","","alice","",0,"Timeline: opened passwords.txt app Notepad account L.alice","Users/alice/AppData/Local/ConnectedDevicesPlatform/L.alice/ActivitiesCache.db",,,,,
"2026-11-03T09:21:40.000000Z","WS01","timeline:focus",0,"live","","","{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\notepad.exe","","alice","",0,"Timeline: in focus for 185 s (until 2026-11-03T09:24:45.000000Z) account L.alice","Users/alice/AppData/Local/ConnectedDevicesPlatform/L.alice/ActivitiesCache.db",,,,,
"2026-11-03T09:26:02.000000Z","WS01","timeline:activity",0,"live","","","C:\Users\alice\AppData\Local\Temp\update.exe","","alice","",0,"Timeline: opened [from ActivityOperation] account L.alice","Users/alice/AppData/Local/ConnectedDevicesPlatform/L.alice/ActivitiesCache.db",,,,,
```

Cómo leerlas:

- Primera fila. Tipo 5. A las 09:21:40 UTC, en la cuenta local de alice, Notepad abrió `passwords.txt`. El texto que sigue a `opened` es el `displayText` del payload; `app Notepad` es `appDisplayName`.
- Segunda fila. Tipo 6, mismo inicio. Notepad tuvo el foco 185 segundos, hasta las 09:24:45. alice tuvo ese fichero en pantalla tres minutos.
- Tercera fila. Otra vez tipo 5. `update.exe`, de la carpeta Temp de alice, se abrió a las 09:26:02. `[from ActivityOperation]` indica que la fila se leyó de la tabla de cola, no de `Activity`. El payload no tenía texto, así que no hay nada detrás de `opened`.
- `account L.alice` es el nombre de la carpeta que contiene la base de datos. `L.` indica una cuenta local.
- `subject_username` sale de la ruta del perfil. Las horas no tienen fracción: la base de datos guarda segundos enteros.

## Cómo lo lee caarea

[caarea](/es/tools/caarea-execution/) reconoce el fichero por su nombre, `ActivitiesCache.db`. Copia la base de datos y su fichero `-wal` a una carpeta temporal y abre la copia, de modo que la evidencia no se modifica. Lee `Activity` y `ActivityOperation` y escribe:

| `artifact` | `ActivityType` | `commandline` |
|------------|----------------|---------------|
| `timeline:activity` | 5 | `Timeline: opened` y, cuando existen, el texto mostrado, `content`, `via`, `app` |
| `timeline:focus` | 6 | `Timeline: in focus for N s (until <fin>)` |
| `timeline:clipboard` | 10, 16 | `Timeline: clipboard content copied` o `Timeline: copy / paste` |
| `timeline:activity` | Otros tipos | `Timeline: activity type N`. Solo cuando la aplicación es una ruta o termina en `.exe` |

La hora de la fila es `StartTime`. Las filas sin hora de inicio o sin nombre de aplicación se omiten. La misma actividad encontrada en las dos tablas se escribe una sola vez. La aplicación va en `processname`, en la forma de ruta de ejecutable cuando `AppId` la tiene.

```bash
caarea -d <carpeta> -o timeline.csv
```

## Referencia rápida

| Dato | Valor |
|------|-------|
| Fichero | `%LOCALAPPDATA%\ConnectedDevicesPlatform\<carpeta de cuenta>\ActivitiesCache.db` (+ `-wal`) |
| Formato | SQLite |
| Disponible desde | Windows 10 versión 1803 |
| Tablas | `Activity`, `ActivityOperation` |
| Timestamp | `StartTime`, segundos Unix, UTC |
| Retención | Unos 30 días |
| Prueba | Uso interactivo de una aplicación por la cuenta |
| No ve | Servicios, tareas, programas sin ventana |
| `artifact` en caarea | `timeline:activity`, `timeline:focus`, `timeline:clipboard` |
