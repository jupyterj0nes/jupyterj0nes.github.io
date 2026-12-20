---
layout: post
title: "Ficheros de texto de PCA en Windows 11: PcaAppLaunchDic.txt y PcaGeneralDb0.txt"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 90
lang: es
ref: windows-pca-launch-dictionary
tags: [windows, pca, ejecucion, artefactos]
description: "Página de referencia de los ficheros de texto del Program Compatibility Assistant de Windows 11 22H2 y posteriores: dónde están, el formato de cada línea, qué significa la hora y qué prueba una fila."
comments: true
---

El Program Compatibility Assistant (PCA) es el servicio de Windows (`PcaSvc`) que vigila los programas en busca de problemas de compatibilidad. Desde Windows 11 22H2 escribe lo que ve en ficheros de texto plano. La pregunta que responden es: **¿qué ejecutable se lanzó, desde qué ruta completa y cuándo fue la última vez?** No necesitan parser: se leen con un editor de texto.

## Dónde está

```
C:\Windows\appcompat\pca\PcaAppLaunchDic.txt
C:\Windows\appcompat\pca\PcaGeneralDb0.txt
C:\Windows\appcompat\pca\PcaGeneralDb1.txt
```

Los ficheros existen en Windows 11 versión 22H2 y posteriores. En Windows 10 no existen.

## Qué registra

**`PcaAppLaunchDic.txt`** tiene una línea por ejecutable. Cada línea tiene dos campos separados por una barra vertical:

```
<ruta completa del ejecutable>|<último lanzamiento, yyyy-MM-dd HH:mm:ss.fff>
```

Ejemplo:

```
C:\Users\alice\Downloads\update.exe|2026-11-03 09:12:50.412
```

| Campo | Significado |
|-------|-------------|
| Ruta | Ruta completa del ejecutable, con letra de unidad |
| Hora | Último lanzamiento de ese ejecutable, en **UTC**, con milisegundos |

Es un diccionario: la ruta es la clave. Un lanzamiento nuevo de la misma ruta sustituye la hora. Los lanzamientos anteriores no se conservan.

**`PcaGeneralDb0.txt`** (y `PcaGeneralDb1.txt`) tiene una línea por cada evento que PCA registró sobre un programa. Cada línea tiene ocho campos separados por una barra vertical:

```
<hora>|<tipo de registro>|<ruta>|<nombre de producto>|<empresa>|<versión>|<id de programa>|<mensaje>
```

| Campo | Significado |
|-------|-------------|
| Hora | Cuándo registró PCA el evento, UTC |
| Tipo de registro | Un número que clasifica el evento |
| Ruta | Ruta del ejecutable. Puede empezar por una variable de entorno (`%programfiles%\...`) y va en minúsculas |
| Nombre de producto, empresa, versión | Datos del recurso de versión del binario. Pueden ir vacíos |
| Id de programa | Identificador del programa, del mismo tipo que usa Amcache |
| Mensaje | Texto del evento, por ejemplo `Abnormal process exit with code 0x1` |

## Qué puedes afirmar y qué no

Puedes afirmar:

- Con `PcaAppLaunchDic.txt`: el ejecutable de esa ruta se lanzó, y la hora de su último lanzamiento. Es evidencia de ejecución con ruta completa y hora precisa.
- Con `PcaGeneralDb0.txt`: PCA registró ese evento para ese programa a esa hora. Una línea con `Abnormal process exit` dice que el proceso se ejecutó y terminó con ese código de salida.
- El nombre de producto y la empresa que declaraba el binario. Una herramienta de un atacante con la empresa vacía o falsa se ve aquí.

No puedes afirmar:

- El usuario. Ninguno de los dos ficheros registra la cuenta.
- La línea de comandos, el proceso padre o el hash.
- Cuántas veces se ejecutó un programa ni cuándo lo hizo antes de la última vez.
- Que un programa que no aparece no se ejecutó. PCA no registra todos los procesos. Cubre el resto con Prefetch, BAM y los registros de eventos.

Qué le afecta:

- Son ficheros de texto. Un administrador puede editar una línea o borrar el fichero con cualquier editor, y nada en el fichero delata el cambio. Compara con la `$MFT` y el USN journal: un borrado o una reescritura de estos ficheros deja registros allí.
- Los ficheros son propios de los Windows 11 recientes. En otras versiones su ausencia es normal.

## Ejemplo comentado

Tres filas tal como las escribe caarea (valores inventados):

```csv
"2026-11-03T09:12:50.412000Z","WS01","pca:launch",0,"live","","","C:\Users\alice\Downloads\update.exe","PcaSvc","","",0,"PCA: last launch","Windows/appcompat/pca/PcaAppLaunchDic.txt",,,,,
"2026-11-03T09:14:31.077000Z","WS01","pca:launch",0,"live","","","C:\Program Files\7-Zip\7zFM.exe","PcaSvc","","",0,"PCA: last launch","Windows/appcompat/pca/PcaAppLaunchDic.txt",,,,,
"2026-11-03T09:13:05.221000Z","WS01","pca:general",0,"live","","","%programfiles%\example tool\helper.exe","PcaSvc","","",0,"PCA driver / abnormal exit: example tool | example corp | 1.0.0.0 | 0006a1b2c3d4e5f60718293a4b5c6d7e8f900000ffff | Abnormal process exit with code 0x1 | exit Abnormal process exit with code 0x1","Windows/appcompat/pca/PcaGeneralDb0.txt",,,,,
```

Cómo leerlas:

- Primera fila. `update.exe`, en la carpeta Downloads de alice, se lanzó a las 09:12:50.412 UTC. Es el último lanzamiento de esa ruta. Las columnas de usuario van vacías: la ruta apunta a alice, pero el fichero no lo dice. Confirma la cuenta con BAM o UserAssist.
- Segunda fila. `7zFM.exe` se lanzó a las 09:14:31. Junto a la primera fila, sitúa el uso de un compresor noventa segundos después de que se ejecutara un ejecutable desconocido.
- Tercera fila. De `PcaGeneralDb0.txt`. A las 09:13:05 PCA registró que `helper.exe` terminó con el código de salida `0x1`. El proceso se ejecutó y terminó de forma anómala. La ruta empieza por `%programfiles%` y va en minúsculas, tal como la escribe el fichero. El texto lleva, en orden: la etiqueta que caarea da al tipo de registro, nombre de producto, empresa, versión, id de programa y el mensaje. El mensaje aparece una segunda vez detrás de `exit`.
- `parentprocessname` es `PcaSvc` en todas las filas. Es el servicio que registró el evento, no el padre real del proceso.

## Cómo lo lee caarea

[caarea](/es/tools/caarea-execution/) reconoce los ficheros por su nombre: `PcaAppLaunchDic.txt` y cualquier `PcaGeneralDb*.txt`. Parte cada línea por la barra vertical, convierte la hora al formato del timeline y escribe una fila por línea. Las líneas sin una hora válida se omiten.

| `artifact` | Fichero | Hora de la fila | `commandline` |
|------------|---------|-----------------|---------------|
| `pca:launch` | `PcaAppLaunchDic.txt` | Segundo campo: último lanzamiento | `PCA: last launch` |
| `pca:general` | `PcaGeneralDb*.txt` | Primer campo: hora del evento | Una etiqueta para el tipo de registro y después los demás campos |

Las horas de los ficheros ya están en UTC. caarea no las desplaza.

```bash
caarea -d <carpeta> -o timeline.csv
```

## Referencia rápida

| Dato | Valor |
|------|-------|
| Carpeta | `C:\Windows\appcompat\pca\` |
| Ficheros | `PcaAppLaunchDic.txt`, `PcaGeneralDb0.txt`, `PcaGeneralDb1.txt` |
| Disponible desde | Windows 11 versión 22H2 |
| Formato | Texto, campos separados por una barra vertical |
| Timestamp | UTC. Diccionario de lanzamientos: último lanzamiento. Base general: hora del evento |
| Prueba ejecución | Sí (diccionario de lanzamientos) |
| Usuario | No se registra |
| Historial | Solo el último lanzamiento por ruta |
| `artifact` en caarea | `pca:launch`, `pca:general` |
