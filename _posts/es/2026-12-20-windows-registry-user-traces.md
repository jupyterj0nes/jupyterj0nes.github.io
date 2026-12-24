---
layout: post
title: "Rastros de registro por usuario: MuiCache, RunMRU, RecentDocs, TrustRecords y otros"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 80
lang: es
ref: windows-registry-user-traces
tags: [windows, registry, ejecucion, artefactos]
description: "RunMRU, RecentDocs, MuiCache y otras huellas de interacción en NTUSER.DAT y UsrClass.dat."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

Un nombre escrito en el buscador del Explorador puede acabar en WordWheelQuery aunque no exista ningún fichero con ese nombre. Para seguir el rastro, separo búsquedas, rutas tecleadas y documentos recientes.

## Dónde están

Todas las rutas están dentro de `NTUSER.DAT` (`C:\Users\<usuario>\NTUSER.DAT`), salvo donde la tabla indica `UsrClass.dat` (`C:\Users\<usuario>\AppData\Local\Microsoft\Windows\UsrClass.dat`).

| Rastro | Clave |
|--------|-------|
| MuiCache | `UsrClass.dat`: `Local Settings\Software\Microsoft\Windows\Shell\MuiCache` |
| RunMRU | `Software\Microsoft\Windows\CurrentVersion\Explorer\RunMRU` |
| RecentDocs | `Software\Microsoft\Windows\CurrentVersion\Explorer\RecentDocs` y una subclave por extensión (`.pdf`, `Folder`) |
| TypedPaths | `Software\Microsoft\Windows\CurrentVersion\Explorer\TypedPaths` |
| WordWheelQuery | `Software\Microsoft\Windows\CurrentVersion\Explorer\WordWheelQuery` |
| Compatibility Assistant Store | `Software\Microsoft\Windows NT\CurrentVersion\AppCompatFlags\Compatibility Assistant\Store` |
| FeatureUsage | `Software\Microsoft\Windows\CurrentVersion\Explorer\FeatureUsage\<subclave>` (Windows 10 versión 1903 y posteriores) |
| RecentApps | `Software\Microsoft\Windows\CurrentVersion\Search\RecentApps\<GUID>` (Windows 10 versiones 1607 a 1709) |
| CapabilityAccessManager | `Software\Microsoft\Windows\CurrentVersion\CapabilityAccessManager\ConsentStore\<capacidad>\NonPackaged\<programa>`. La misma estructura existe en el hive SOFTWARE |
| Office TrustRecords | `Software\Microsoft\Office\<versión>\<aplicación>\Security\Trusted Documents\TrustRecords` |

## Qué registran

| Rastro | Contenido | Hora disponible |
|--------|-----------|-----------------|
| MuiCache | Un valor por programa cuyo nombre mostró Windows: `<ruta>.FriendlyAppName`, `<ruta>.ApplicationCompany`. La ruta es la ruta completa del ejecutable | Solo la hora de la clave |
| RunMRU | Comandos tecleados en el cuadro Ejecutar (Win+R). Valores `a`, `b`, `c`...; `MRUList` da el orden | Hora de la clave = entrada más reciente |
| RecentDocs | Nombres de ficheros y carpetas abiertos desde Explorer. `MRUListEx` da el orden | Hora de la clave = entrada más reciente, por subclave |
| TypedPaths | Rutas tecleadas en la barra de direcciones de Explorer. `url1` es la más reciente | Hora de la clave = entrada más reciente |
| WordWheelQuery | Búsquedas tecleadas en el cuadro de búsqueda de Explorer | Hora de la clave = entrada más reciente |
| Compatibility Assistant Store | Un valor por ejecutable que siguió el Program Compatibility Assistant; el nombre es la ruta completa | Solo la hora de la clave |
| FeatureUsage | Contadores por aplicación en la barra de tareas, en las subclaves `AppLaunch`, `AppSwitched`, `ShowJumpView`, `AppBadgeUpdated` | Solo la hora de la clave |
| RecentApps | Por aplicación: `AppId`, `LaunchCount`, `LastAccessedTime` | `LastAccessedTime` (FILETIME), por aplicación |
| CapabilityAccessManager | Por capacidad (`microphone`, `webcam`, `location`) y programa: `LastUsedTimeStart`, `LastUsedTimeStop`. El nombre de la clave es la ruta con `#` en lugar de `\` | Inicio y fin (FILETIME), por programa |
| Office TrustRecords | Un valor por documento en el que el usuario confió. El nombre es la ruta del documento. El dato empieza por un FILETIME de 8 bytes. Los últimos 4 bytes son `FF FF FF 7F` cuando el usuario pulsó **Habilitar contenido** | Hora propia, por documento |

La distinción importante es la última columna. Una clave de registro tiene una sola hora de última escritura (la «hora de la clave»). Cuando una lista tiene diez entradas y una hora, **la hora es solo de la entrada más reciente** (posición 0). Las otras nueve ocurrieron antes, en un momento desconocido.

## Buscar un fichero y abrirlo dejan huellas distintas

Puedes afirmar:

- RunMRU: el usuario tecleó ese comando exacto en el cuadro Ejecutar.- TypedPaths, WordWheelQuery: el usuario tecleó esa ruta o ese término de búsqueda.
- RecentDocs: el usuario abrió un fichero con ese nombre. La clave tiene el nombre, no la carpeta.
- MuiCache, Compatibility Assistant Store: Windows trató un fichero de esa ruta en la sesión del usuario antes de la hora de la clave. Casi siempre es porque el programa se ejecutó. MuiCache también incluye DLL, así que confírmalo con otro artefacto.
- CapabilityAccessManager: ese programa usó el micrófono, la cámara o la ubicación desde la hora de inicio hasta la de fin.
- TrustRecords con `FF FF FF 7F`: el usuario habilitó el contenido activo de ese documento. A partir de ahí las macros podían ejecutarse. Sin esa terminación, el usuario solo habilitó la edición.

No puedes afirmar:

- Una hora para las entradas de una lista que no son la más reciente, ni para cada programa de MuiCache, el Store y FeatureUsage.
- Que algo no ocurrió porque no aparece. Estas listas son cortas y el usuario puede vaciarlas.

Qué les afecta: el usuario puede escribir en todas estas claves. Un proceso que corra con ese usuario puede borrar valores. Los valores borrados pueden quedar en celdas liberadas del hive, en los transaction logs y en las Volume Shadow Copies.

## Ejemplo comentado

Cuatro filas tal como las escribe caarea (valores inventados):

```csv
"2026-11-03T09:08:11.220417Z","WS01","registry:runmru",0,"live","alice","","mstsc /v:198.51.100.20","explorer.exe","alice","",0,"List: RunMru, Position: Some(0), Key: Software\Microsoft\Windows\CurrentVersion\Explorer\RunMRU","Users/alice/NTUSER.DAT",,,,,
"2026-11-03T09:08:11.220417Z","WS01","registry:runmru",0,"live","alice","","cmd","explorer.exe","alice","",0,"List: RunMru, Position: Some(1), Key: Software\Microsoft\Windows\CurrentVersion\Explorer\RunMRU","Users/alice/NTUSER.DAT",,,,,
"2026-11-03T09:10:22.000000Z","WS01","registry:msoffice:trustrecords",0,"live","alice","","%USERPROFILE%/Downloads/invoice.docm","Word.exe","alice","",0,"Office: 16.0/Word Trusted Document / Macro Execution Enabled","Users/alice/NTUSER.DAT",,,,,
"2026-11-03T09:16:05.731900Z","WS01","registry:capability_access",0,"live","alice","","C:\Users\alice\AppData\Local\Temp\update.exe","CapabilityAccessManager","alice","",0,"Used microphone (until 2026-11-03T09:19:30.118200Z)","Users/alice/NTUSER.DAT",,,,,
```

Cómo leerlas:

- Filas 1 y 2. Las dos llevan la hora de la clave. `Position: Some(0)` es la entrada más reciente: alice tecleó `mstsc /v:198.51.100.20` a las 09:08:11. `Position: Some(1)` es anterior: alice tecleó `cmd` antes de esa hora. No sitúes la fila 2 a las 09:08:11 en tu informe.
- Fila 3. A las 09:10:22 alice pulsó Habilitar contenido en `invoice.docm` en Word. La hora es la del propio registro. Si Word lanza un proceso hijo justo después, esta fila es la causa.
- Fila 4. `update.exe`, en la carpeta Temp de alice, usó el micrófono de 09:16:05 a 09:19:30. Cuando no hay hora de fin, el texto dice `until still in use`.

## Lectura del CSV de CAAREA

[caarea](/es/tools/caarea-execution/) lee cada `NTUSER.DAT` y `UsrClass.dat`, aplica los transaction logs y escribe una fila por entrada:

| `artifact` | Hora de la fila |
|------------|-----------------|
| `registry:runmru`, `registry:recentdocs`, `registry:typedpaths`, `registry:wordwheelquery` | Última escritura de la clave. La posición va en `commandline`; solo `Position: Some(0)` tiene como fecha la hora de la fila |
| `registry:muicache`, `registry:pca_store`, `registry:featureusage` | Última escritura de la clave; el texto dice `(key time)` |
| `registry:recentapps` | `LastAccessedTime` |
| `registry:capability_access` | `LastUsedTimeStart` |
| `registry:msoffice:trustrecords` | El FILETIME propio del registro; la hora de la clave si el registro no lo tiene |

La entrada (comando, ruta, nombre, documento) va en `processname`.

```bash
caarea -d <carpeta> -o timeline.csv
```

## Referencia rápida

| Pregunta | Rastro | `artifact` |
|----------|--------|------------|
| Qué tecleó el usuario en Win+R | RunMRU | `registry:runmru` |
| Qué ruta tecleó en Explorer | TypedPaths | `registry:typedpaths` |
| Qué buscó | WordWheelQuery | `registry:wordwheelquery` |
| Qué ficheros abrió | RecentDocs | `registry:recentdocs` |
| Qué ejecutables se vieron en la sesión | MuiCache, Store | `registry:muicache`, `registry:pca_store` |
| Qué aplicaciones usó, con contadores | FeatureUsage, RecentApps | `registry:featureusage`, `registry:recentapps` |
| Qué programa usó el micrófono o la cámara | CapabilityAccessManager | `registry:capability_access` |
| Habilitó el usuario las macros | TrustRecords | `registry:msoffice:trustrecords` |

**Referencias** · [RegistryPlugins](https://github.com/EricZimmerman/RegistryPlugins)
