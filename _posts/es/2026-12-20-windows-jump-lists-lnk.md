---
layout: post
title: "Jump Lists y accesos directos LNK: qué aplicación abrió qué fichero"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 70
lang: es
ref: windows-jump-lists-lnk
tags: [windows, jumplists, ejecucion, artefactos]
description: "Página de referencia de las Jump Lists (destinos automáticos y personalizados) y los accesos directos LNK: dónde están, qué guarda cada uno, qué significa cada timestamp y qué prueba una fila."
comments: true
---

Un fichero LNK es un acceso directo: un fichero pequeño que apunta a un destino (un fichero, una carpeta, un programa) y guarda datos sobre él. Una Jump List es la lista de elementos recientes y anclados que Windows muestra para una aplicación en la barra de tareas; por dentro es un conjunto de estructuras LNK. La pregunta que responden es: **¿con qué aplicación abrió este usuario qué fichero o carpeta, y cuándo?**

## Dónde está

Todo está en el perfil de cada usuario:

| Artefacto | Ruta |
|-----------|------|
| Accesos directos recientes | `C:\Users\<usuario>\AppData\Roaming\Microsoft\Windows\Recent\*.lnk` |
| Jump Lists automáticas | `...\Recent\AutomaticDestinations\<AppID>.automaticDestinations-ms` |
| Jump Lists personalizadas | `...\Recent\CustomDestinations\<AppID>.customDestinations-ms` |

Las Jump Lists existen desde Windows 7. Los ficheros LNK existen en todas las versiones, y también fuera de `Recent`: el escritorio, el menú Inicio o cualquier sitio donde un atacante deje uno.

El `<AppID>` del nombre del fichero es un identificador hexadecimal de 16 dígitos de la aplicación. Windows lo calcula a partir de la ruta del ejecutable, salvo que la aplicación fije su propio identificador. El mismo programa instalado en otra ruta tiene otro AppID.
El formato LNK es público: Microsoft lo documenta como MS-SHLLINK (Shell Link Binary File Format).

## Qué registra

Una estructura LNK:

| Campo | Significado |
|-------|-------------|
| Ruta del destino | Ruta local del destino, o su ruta de red |
| Fechas y tamaño del destino | Fechas de creación, acceso y modificación del **destino**, y su tamaño, tal como eran cuando se escribió el acceso directo |
| Argumentos | Argumentos de línea de comandos que se pasan al destino |
| Directorio de trabajo | Carpeta en la que arranca el destino |
| Identificador de máquina | Nombre NetBIOS de la máquina donde se creó el acceso directo (datos de tracker) |

Una Jump List **automática** es un fichero compuesto (OLE). Tiene un stream por elemento, cada uno una estructura LNK, y un stream llamado `DestList` con un registro por elemento:

| Campo de `DestList` | Significado |
|---------------------|-------------|
| Número de entrada | Identificador del elemento dentro de la lista |
| Último acceso | Última vez que la aplicación abrió ese elemento |
| Contador de accesos | Veces que se abrió el elemento (en las versiones del formato que lo tienen) |
| Anclado | Si el usuario ancló el elemento |

Una Jump List **personalizada** la escribe la propia aplicación: tareas y elementos que la aplicación decide mostrar. Es una secuencia de estructuras LNK sin `DestList`, así que sus elementos no tienen hora propia.

Qué significa cada timestamp:

- Último acceso de `DestList`: cuándo abrió la aplicación el elemento por última vez. Es la mejor hora de este artefacto.
- Fecha de modificación de un `.lnk` de `Recent`: cuándo se reescribió el acceso directo por última vez, es decir, la última vez que se abrió el destino desde el entorno gráfico.
- Fechas dentro del LNK: son del fichero de destino, no de la apertura.

## Qué puedes afirmar y qué no

Puedes afirmar:

- El usuario abrió ese destino con esa aplicación. Esto prueba también que la aplicación se ejecutó en la sesión de ese usuario.
- Cuándo se abrió por última vez (listas automáticas).
- Que el destino existió, con ese tamaño y esas fechas, aunque ahora esté borrado o estuviera en un USB o en un recurso de red.
- El nombre de la máquina donde se creó un acceso directo. Uno que llegó por correo o en un comprimido lleva el nombre de la máquina de quien lo construyó.

No puedes afirmar:

- Todas las veces que se abrió. Tienes el último acceso y, como mucho, un contador.
- Que un destino que no está en las listas no se abrió. No todos los programas añaden elementos a `Recent`.
- Solo con una lista personalizada, cuándo ocurrió algo.

Qué le afecta:

- Los ficheros son del usuario. El usuario puede borrar los elementos recientes desde la configuración de Windows, y cualquier proceso suyo puede borrar los ficheros.
- Las fechas de un `.lnk` son fechas del sistema de ficheros. Una copia que no las conserve da la hora de la copia, así que recoge estos ficheros con un método que mantenga sus timestamps.

## Ejemplo comentado

Tres filas tal como las escribe caarea (valores inventados):

```csv
"2026-11-03T09:20:15.000000Z","WS01","jumplist:automatic",0,"live","","","C:\Users\alice\Documents\payroll.xlsx","Excel 2010 (9839aec31243a928)","alice","",0,"Opened by app Excel 2010 (9839aec31243a928): entry 7 accessed 3 time(s) machine: ws01 target modified 2026-10-28T16:02:11.000000Z","Users/alice/AppData/Roaming/Microsoft/Windows/Recent/AutomaticDestinations/9839aec31243a928.automaticDestinations-ms",,,,,
"2026-11-03T09:20:15.482113Z","WS01","lnk",0,"live","","","C:\Users\alice\Documents\payroll.xlsx","","alice","",0,"Shortcut used (file time): cwd: C:\Users\alice\Documents machine: ws01 target modified 2026-10-28T16:02:11.000000Z","Users/alice/AppData/Roaming/Microsoft/Windows/Recent/payroll.xlsx.lnk",,,,,
"2026-11-03T09:31:47.905220Z","WS01","lnk",0,"live","","","C:\Windows\System32\cmd.exe","","alice","",0,"Shortcut used (file time): args: /c powershell -w hidden -f C:\Users\alice\AppData\Local\Temp\a.ps1 machine: desktop-7k2q target modified 2026-05-14T08:30:02.000000Z","Users/alice/Desktop/Invoice.pdf.lnk",,,,,
```

Cómo leerlas:

- Primera fila. Excel abrió `payroll.xlsx` por última vez a las 09:20:15 UTC, en la sesión de alice. La hora sale de `DestList`. `accessed 3 time(s)` es el contador. `parentprocessname` lleva la aplicación: caarea conoce este AppID y escribe su nombre delante del identificador.
- Segunda fila. El acceso directo de `Recent` del mismo fichero. Su fecha coincide con la primera fila: describen la misma apertura.
- Tercera fila. Un acceso directo en el escritorio de alice llamado `Invoice.pdf.lnk`. Su destino no es un PDF: es `cmd.exe` con argumentos que lanzan un script de PowerShell oculto. `machine: desktop-7k2q` no es WS01: se construyó en otra máquina. La hora de la fila es la del fichero `.lnk`. Esta fila no prueba que alice lo pulsara; busca `cmd.exe` y `powershell.exe` justo después de las 09:31:47 en los demás artefactos.

## Cómo lo lee caarea

[caarea](/es/tools/caarea-execution/) lee todos los ficheros `*.automaticDestinations-ms`, `*.customDestinations-ms` y `*.lnk` que encuentra en la carpeta. Escribe:

| `artifact` | Origen | Hora de la fila |
|------------|--------|-----------------|
| `jumplist:automatic` | Elemento de una lista automática | Último acceso de `DestList`. Si no lo hay, la fecha del fichero de la lista, marcada como `(list file time)` |
| `jumplist:custom` | Elemento de una lista personalizada | Fecha del fichero de la lista, marcada como `(list file time)` |
| `lnk` | Un fichero `.lnk` | Fecha de modificación del fichero `.lnk` |

El destino va en `processname`. Los argumentos, el directorio de trabajo, el identificador de máquina y la fecha de modificación del destino van en `commandline`. El usuario sale de la parte `Users\<nombre>` de la ruta. Los AppID conocidos se escriben con el nombre de la aplicación; los demás se quedan como identificador.

```bash
caarea -d <carpeta> -o timeline.csv
```

## Referencia rápida

| Dato | Valor |
|------|-------|
| Accesos directos recientes | `%APPDATA%\Microsoft\Windows\Recent\*.lnk` |
| Listas automáticas | `%APPDATA%\Microsoft\Windows\Recent\AutomaticDestinations\` |
| Listas personalizadas | `%APPDATA%\Microsoft\Windows\Recent\CustomDestinations\` |
| Disponible desde | Jump Lists: Windows 7 |
| Mejor timestamp | Último acceso de `DestList` (listas automáticas) |
| Prueba | El usuario abrió el destino con esa aplicación |
| Usuario | Dueño del perfil |
| `artifact` en caarea | `jumplist:automatic`, `jumplist:custom`, `lnk` |
