---
layout: post
title: "Sysmon como fuente de ejecución: creación de procesos y qué hizo cada proceso"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 120
lang: es
ref: windows-sysmon-execution
tags: [windows, sysmon, ejecucion, artefactos]
description: "Del ProcessGuid del arranque a los ficheros y conexiones del mismo proceso."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

En el ejercicio de CAAREA hay 617 eventos Sysmon 1. De ellos, 31 quedan antes del corte y 586 a partir de él. Para reconstruir el árbol necesito conservar los dos grupos.

## Dónde está

- Canal `Microsoft-Windows-Sysmon/Operational`, fichero `C:\Windows\System32\winevt\Logs\Microsoft-Windows-Sysmon%4Operational.evtx`.
- Windows 11 ofrece [Sysmon integrado como característica opcional](https://learn.microsoft.com/en-us/windows/security/operating-system-security/sysmon/overview). También existe la versión independiente de Sysinternals. Comprueba qué variante estaba habilitada y desde cuándo.
- El fichero de configuración decide qué eventos se escriben y cuáles se descartan. Dos ejemplos: las conexiones de red (evento 3) y las cargas de imágenes (evento 7) no se registran si la configuración no las activa. Los algoritmos de hash del evento 1 también se eligen ahí.

## Qué registra

### Procesos, cargas de imagen y creación de ficheros

| Evento | Significado | Campos que importan |
|--------|-------------|---------------------|
| 1 | Proceso creado | `Image`, `CommandLine`, `User`, `ProcessGuid`, `ProcessId`, `Hashes`, `OriginalFileName`, `IntegrityLevel`, `LogonId`, `ParentImage`, `ParentCommandLine`, `ParentProcessGuid` |
| 5 | Proceso terminado | `Image`, `ProcessGuid`, `ProcessId` |
| 6 | Controlador cargado | `ImageLoaded`, `Hashes`, `Signed`, `Signature` |
| 7 | Imagen (DLL) cargada por un proceso | `Image`, `ImageLoaded`, `Signed`, `Signature` |
| 11 | Fichero creado | `Image` (quién lo escribió), `TargetFilename` |

Eventos que muestran qué hizo un proceso en marcha:

| Evento | Significado |
|--------|-------------|
| 2 | Cambió la fecha de creación de un fichero |
| 3 | Abrió o aceptó una conexión de red |
| 8 | Creó un hilo en otro proceso (`CreateRemoteThread`) |
| 10 | Abrió otro proceso (`GrantedAccess` lleva la máscara de acceso) |
| 15 | Escribió un flujo con nombre (alternate data stream) |
| 17 | Creó un named pipe |
| 19, 20, 21 | Registró un filtro de eventos WMI, un consumidor, o enlazó uno con otro |
| 22 | Hizo una consulta DNS |
| 23, 26 | Borró un fichero (el 23 además guarda una copia en el directorio de archivo) |
| 25 | Manipulación del proceso: se sustituyó la imagen en memoria |
| 27, 28 | Sysmon bloqueó la escritura de un ejecutable / bloqueó el borrado seguro de un fichero |
| 29 | Se escribió un fichero ejecutable nuevo |

Tres campos del evento 1 no existen en el 4688 de Security:

- **`ProcessGuid`** es un identificador único del proceso. Windows reutiliza los PID; este valor no se reutiliza. Los eventos que el proceso provoca después (3, 11, 22, y el 10 como `SourceProcessGUID`) llevan el mismo valor, así que se pueden unir con su evento 1 sin dudas.
- **`Hashes`** identifica el fichero se llame como se llame. `OriginalFileName` sale del recurso de versión del fichero: `Image` = `C:\Users\Public\svc.exe` con `OriginalFileName` = `PsExec.c` es un PsExec renombrado.
- **`ParentCommandLine`** da los argumentos del padre sin tener que buscar el evento del propio padre.

## Un fichero creado y un proceso iniciado

El evento 11 identifica al proceso que escribió el fichero. Para demostrar que el fichero de destino se ejecutó, busco su propio evento 1.

![Creación de proceso seleccionada en la demo de CAAREA.](/assets/images/caarea/event.jpg)

Se puede afirmar:

- Que el proceso se creó, con esa línea de comandos, desde ese padre, y que el fichero tenía esos hashes.
- Que un proceso concreto, identificado por su `ProcessGuid`, se conectó a una dirección, abrió `lsass.exe`, escribió un fichero o creó un pipe.

No se puede afirmar:

- **Que algo no ocurrió** porque no haya evento. La configuración puede excluirlo. Antes de afirmar una ausencia hay que leer la configuración en uso.
- **Que el registro está completo.** Sysmon es un servicio con un controlador; un administrador puede pararlo, descargar el controlador o cargar una configuración que no registre nada. Sysmon escribe el evento 4 cuando su servicio cambia de estado y el evento 16 cuando cambia su configuración.

Retención: el canal tiene un tamaño máximo y sobrescribe los eventos más antiguos al llenarse. Con las cargas de imágenes o las conexiones de red activadas, se llena rápido. Borrar el canal deja el evento 104 en el registro System.

## Ejemplo comentado

Filas reales de las colecciones públicas EVTX-to-MITRE-Attack y DeepBlueCLI, tal como las escribe caarea. Columnas mostradas: `timestamp`, `artifact`, `processname`, `pid`, `commandline`.

| timestamp | artifact | processname | pid | commandline |
|-----------|----------|-------------|-----|-------------|
| `2023-04-19T17:46:27.021276Z` | `evtx:sysmon:1` | `C:\Windows\System32\wevtutil.exe` | 9044 | `"C:\WINDOWS\system32\wevtutil.exe" cl security` |
| `2021-12-04T21:19:16.804487Z` | `evtx:sysmon:17` | `C:\Windows\PSEXESVC.exe` | 4752 | `Pipe created: \PSEXESVC` |
| `2021-12-04T21:19:17.757697Z` | `evtx:sysmon:22` | `C:\TOOLS\PsExec64.exe` | 2124 | `DNS query: fs03vuln -> 10.23.42.38;` |
| `2021-10-21T20:40:43.136112Z` | `evtx:sysmon:10` | `C:\TOOLS\Mimikatzx64\mimikatz.exe` | 2032 | `Process opened: C:\Windows\system32\lsass.exe (PID 512), access 0x1010` |
| `2021-11-30T22:05:50.864921Z` | `evtx:sysmon:3` | `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe` | 2668 | `Network connection (tcp, outbound): 10.23.42.38:62095 -> 10.23.123.11:443 (-)` |

- La fila 1 es una creación de proceso. En esa misma fila, `parentprocessname` es `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe`, `subject_username` es `VALKYRIE\fgaeta` y `target_username` es `High`: caarea escribe en esa columna el nivel de integridad del evento 1.
- Las filas 2 y 3 son del mismo equipo y de la misma ejecución de PsExec: el binario del servicio, `PSEXESVC.exe`, crea su pipe, y el cliente, `PsExec64.exe`, resuelve un nombre de equipo.
- Fila 4: la columna de proceso es siempre el proceso que actuó. El proceso que abrió está en `commandline`, con la máscara de acceso.
- Fila 5: la misma regla. La conexión está en `commandline` y el proceso que la hizo, en `processname`.

## Lectura del CSV de CAAREA

caarea lee todos los `.evtx` de la evidencia y se queda con los eventos cuyo proveedor es Sysmon. El valor de `artifact` es `evtx:sysmon:<id>`: `evtx:sysmon:1`, `evtx:sysmon:5`, `evtx:sysmon:6`, `evtx:sysmon:7`, `evtx:sysmon:11`, y `evtx:sysmon:2`, `:3`, `:8`, `:10`, `:15`, `:17`, `:19` a `:23`, `:25` a `:29`.

- Evento 1: `processname` = `Image`, `commandline` = `CommandLine`, `parentprocessname` = `ParentImage`, `subject_username` = `User`, `target_username` = `IntegrityLevel`, `pid` = `ProcessId`.
- Eventos 8 y 10: `processname` = `SourceImage`. Eventos 6 y 7: `processname` = `ImageLoaded`; en el 7, `parentprocessname` es el proceso que la cargó.
- El resto de eventos: `processname` = `Image` y una frase en `commandline` (`File created: ...`, `DNS query: ...`, `Pipe created: ...`). Los eventos de fichero 23, 26, 27, 28 y 29 incluyen los hashes en esa frase.
- La pareja de `ProcessGuid` del evento 1 se usa para reconstruir el árbol de procesos. Los hashes y la línea de comandos del padre del evento 1 no son columnas de la línea de tiempo: hay que leerlos en el evento original.

```bash
caarea -d <carpeta> -o timeline.csv --hunt
```

Más en [CAAREA en dos minutos](/es/tools/caarea-execution/).

## Referencia rápida

| Elemento | Valor |
|----------|-------|
| Registro | `Microsoft-Windows-Sysmon%4Operational.evtx` |
| Requiere | Sysmon instalado; la configuración decide qué se registra |
| Ejecución | 1 proceso, 5 fin, 6 controlador, 7 carga de imagen, 11 fichero creado |
| Actividad | 2, 3, 8, 10, 15, 17, 19-21, 22, 23/26, 25, 27-29 |
| Clave de unión | `ProcessGuid` (no se reutiliza) |
| Identidad del fichero | `Hashes`, `OriginalFileName` |
| Activo por defecto | No. No forma parte de Windows |
| `artifact` en caarea | `evtx:sysmon:<id>` |

**Referencias** · [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon) · [EVTX-ATTACK-SAMPLES](https://github.com/sbousseaden/EVTX-ATTACK-SAMPLES)
