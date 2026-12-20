---
layout: post
title: "Amcache.hve: el inventario de ejecutables y su SHA-1"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 30
lang: es
ref: windows-amcache
tags: [windows, amcache, ejecucion, artefactos]
description: "Página de referencia de Amcache.hve: los dos formatos, los campos de una entrada de fichero, qué cubre el SHA-1, qué significa el timestamp y el antiguo Syscache.hve."
comments: true
---

`Amcache.hve` es un hive de registro donde Windows mantiene un inventario de los programas, ejecutables, drivers y dispositivos del equipo. De cada ejecutable guarda la ruta y un SHA-1. La pregunta que responde es: **¿qué ejecutable había en esta ruta y cuál era su hash?** Te da el hash de un fichero que quizá ya no existe.

## Dónde está

```
C:\Windows\AppCompat\Programs\Amcache.hve
C:\Windows\AppCompat\Programs\Amcache.hve.LOG1
C:\Windows\AppCompat\Programs\Amcache.hve.LOG2
```

Recoge los `.LOG1` y `.LOG2` junto con el hive: los cambios recientes pueden estar todavía solo en ellos.

El hive tiene dos formatos, y un mismo hive puede contener los dos:

| Windows | Claves | Forma |
|---------|--------|-------|
| 8 hasta los primeros Windows 10 | `Root\File\<volumen>\<id>` y `Root\Programs\<id>` | Valores con números como nombre (`15` es la ruta, `101` el SHA-1) |
| 10 versión 1607 y posteriores | `Root\InventoryApplicationFile`, `Root\InventoryApplication`, `Root\InventoryApplicationShortcut`, `Root\InventoryDriverBinary`, `Root\InventoryDriverPackage`, `Root\InventoryDevicePnp`, `Root\InventoryDeviceContainer` | Una clave por entrada, valores con nombre |

Un estudio público y detallado del formato es "Analysis of the AmCache" de la ANSSI (Blanche Lagny).

## Qué registra

Campos de una entrada de fichero (`InventoryApplicationFile`):

| Valor | Significado |
|-------|-------------|
| `LowerCaseLongPath` | Ruta completa del fichero, en minúsculas |
| `FileId` | `0000` seguido del SHA-1 del fichero (40 dígitos hexadecimales) |
| `Size` | Tamaño del fichero |
| `LinkDate` | Fecha de enlazado de la cabecera PE (cuándo se compiló el binario) |
| `ProgramId` | El programa al que pertenece el fichero; coincide con una clave de `InventoryApplication` |
| `Name`, `Publisher`, `Version`, `ProductName` | Datos del recurso de versión del binario |

En el formato antiguo, una entrada de `Root\File` lleva el mismo tipo de datos en valores numerados: `15` ruta, `101` SHA-1, `11` última modificación del fichero, `12` creación del fichero, `f` fecha de enlazado, `100` id de programa.

Dos cosas sobre el SHA-1:

- Es el hash del contenido del fichero, así que puedes buscarlo en fuentes de inteligencia de amenazas.
- En ficheros grandes Windows solo calcula el hash de los primeros 31.457.280 bytes (unos 30 MB). El hash de un fichero mayor no coincidirá con el SHA-1 del fichero completo.

Timestamps:

- **Última escritura de la clave**: cuándo el inventario escribió o actualizó la entrada. No es la hora de ejecución.
- `LinkDate`: cuándo se compiló el binario. Viene del propio fichero y se puede falsificar.
- Formato antiguo, valores `11` y `12`: fechas del fichero en disco.

## Qué puedes afirmar y qué no

Puedes afirmar:

- Un fichero con ese SHA-1 existió en esa ruta en el equipo.
- Con qué programa (instalador o paquete) lo relacionó Windows.
- Que el fichero ya estaba en el equipo en el momento de la última escritura de la clave.

No puedes afirmar:

- **Que el fichero se ejecutó.** Una entrada significa que Windows inventarió el fichero. Muchas veces ocurre porque se ejecutó, y también ocurre con ficheros que solo estaban presentes, por ejemplo los de un programa instalado. Confirma la ejecución con Prefetch, BAM, UserAssist o el evento 4688.
- La hora de ejecución ni cuántas veces se ejecutó.
- Qué usuario lo ejecutó. El hive es del equipo.

Qué le afecta:

- El inventario lo escriben tareas del sistema, no el arranque del programa. Un fichero que se ejecutó y se borró enseguida puede no llegar a tener entrada.
- Un administrador puede borrar claves o el hive entero. Las claves borradas pueden quedar en celdas liberadas del hive.

## Ejemplo comentado

Dos filas tal como las escribe caarea (valores inventados):

```csv
"2026-11-03T09:14:02.118456Z","WS01","registry:amcache:file",0,"live","N/A","","c:\users\alice\appdata\local\temp\update.exe","","SYSTEM","",0,"SHA1: 3f2a9c0d5b7e1846a0c4d92e7b5f6138ac01d7e4, Class: file","Windows/AppCompat/Programs/Amcache.hve",,,,,
"2026-11-03T09:14:02.118456Z","WS01","registry:amcache:program",0,"live","N/A","","0000a1b2c3d4e5f60718293a4b5c6d7e8f9000000904","","SYSTEM","",0,"SHA1: N/A, Class: program","Windows/AppCompat/Programs/Amcache.hve",,,,,
```

Cómo leerlas:

- Primera fila. `update.exe`, en la carpeta Temp de alice, tiene el SHA-1 `3f2a9c0d...`. El `0000` inicial de `FileId` ya está quitado. El timestamp es la última escritura de la clave: el inventario registró el fichero a las 09:14:02. El fichero estaba en el equipo en ese momento o antes. No dice que se ejecutara a las 09:14:02.
- Segunda fila. Una entrada de programa. Cuando la entrada no tiene ruta, `processname` lleva el nombre de la clave. Estas filas sirven para ver qué había instalado; no llevan hash.
- `subject_username` es `SYSTEM` en todas las filas de Amcache: este artefacto no tiene usuario.

Siguiente paso con la primera fila: busca el SHA-1 en tus fuentes de inteligencia y después busca la misma ruta en Prefetch, BAM y los registros de eventos para situar la ejecución en el tiempo.

## Cómo lo lee caarea

[caarea](/es/tools/caarea-execution/) lee los dos formatos y antes aplica los transaction logs. Escribe una fila por entrada. El valor de `artifact` indica la clase:

`registry:amcache:file`, `registry:amcache:program`, `registry:amcache:shortcut`, `registry:amcache:driver_binary`, `registry:amcache:driver_package`, `registry:amcache:device_pnp`, `registry:amcache:device_container`.

En el formato nuevo, el timestamp de la fila es la última escritura de la clave. En el formato antiguo `Root\File` es la última modificación del fichero (valor `11`), o su creación (valor `12`) si no hay fecha de modificación. Las entradas recuperadas de celdas liberadas del hive llevan `:deleted` al final, por ejemplo `registry:amcache:file:deleted`.

```bash
caarea -d <carpeta> -o timeline.csv
```

## Syscache.hve (Windows 7 / Server 2008 R2)

`Syscache.hve` está en `System Volume Information` en Windows 7 y Server 2008 R2. Cada clave bajo `DefaultObjectStore\ObjectTable` describe un ejecutable: `_FileId_` (la referencia del fichero en la `$MFT`: entrada y número de secuencia), `_Usn_`, `AeFileID` (`0000` más el SHA-1) y `AeProgramID`. No hay ruta. Para obtener el nombre, busca el número de entrada en la `$MFT` del mismo volumen.

caarea escribe estas filas con `artifact` = `registry:syscache`. El timestamp es la última escritura de la clave. `processname` lleva el número de entrada de la `$MFT`, y `commandline` lleva el SHA-1, el id de programa y el USN.

## Referencia rápida

| Dato | Valor |
|------|-------|
| Fichero | `C:\Windows\AppCompat\Programs\Amcache.hve` (+ `.LOG1`, `.LOG2`) |
| Entradas de fichero | `Root\InventoryApplicationFile` (nuevo), `Root\File\<volumen>\<id>` (antiguo) |
| Hash | SHA-1 en `FileId` tras `0000`; primeros 31.457.280 bytes en ficheros grandes |
| Timestamp | Última escritura de la clave = cuándo se escribió la entrada |
| Prueba ejecución | No. Prueba presencia |
| Usuario | No se registra |
| `artifact` en caarea | `registry:amcache:<clase>`, `registry:syscache` |
