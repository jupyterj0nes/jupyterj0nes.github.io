---
layout: post
title: "Otros eventos de ejecución: AppLocker, BITS, Shell-Core, MSI, fallos, 4648, 5145 y borrado de registros"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 180
lang: es
ref: windows-other-execution-events
tags: [windows, event-logs, ejecucion, artefactos]
description: "Página de referencia de las fuentes de eventos menores que muestran ejecución: AppLocker, BITS-Client, Shell-Core, MsiInstaller, Application Error y WER, USER32 1074, Security 4648 y 5145, el borrado de registros 1102 y 104, y SQL Server 15457."
comments: true
---

Los eventos de creación de procesos faltan a menudo: la auditoría estaba desactivada o el registro ya se ha sobrescrito. Otros componentes de Windows escriben un evento cuando se permite ejecutar un programa, se descarga un fichero, algo falla, se instala un paquete o se inicia sesión con otras credenciales. Cada fuente de esta página responde a una parte pequeña de la misma pregunta: **qué se ejecutó en este equipo cuando nada más lo registró**.

## Dónde está y qué registra

Todos los ficheros están en `C:\Windows\System32\winevt\Logs\`.

| Fuente (canal) | Eventos | Significado | Existe cuando |
|----------------|---------|-------------|---------------|
| `Microsoft-Windows-AppLocker/EXE and DLL` | 8002, 8003, 8004 | Ejecutable o DLL permitido / se habría bloqueado (modo auditoría) / bloqueado | Hay una directiva de AppLocker aplicada |
| `Microsoft-Windows-AppLocker/MSI and Script` | 8005, 8006, 8007 | Los mismos tres veredictos para instaladores y scripts | Hay una directiva de AppLocker aplicada |
| `Microsoft-Windows-AppLocker/Packaged app-Execution` | 8020, 8021, 8022 | Lo mismo para aplicaciones empaquetadas | Hay una directiva de AppLocker aplicada |
| `Microsoft-Windows-Bits-Client/Operational` | 3, 4 | Trabajo de BITS creado / completado: título, propietario, proceso que lo creó | El canal está habilitado |
| | 59, 60 | Transferencia iniciada / detenida: la URL y los bytes transferidos | |
| `Microsoft-Windows-Shell-Core/Operational` | 9707, 9708 | Un comando de `Run` o `RunOnce` empezó / terminó | El canal está habilitado |
| `Application`, proveedor `MsiInstaller` | 1040 | Empieza una transacción de instalación: ruta del paquete y PID del cliente | Siempre |
| | 1033, 1034 | Producto instalado / desinstalado: nombre, versión, fabricante | |
| | 11707, 11708, 11724 | Instalación completada / fallida / desinstalación completada | |
| `Application`, proveedor `Application Error` | 1000 | Un programa falló: nombre, versión, módulo que falla, código de excepción, ruta, PID | Siempre |
| `Application`, proveedor `Windows Error Reporting` | 1001 | Informe de un fallo: nombre del evento, programa, módulo | Siempre |
| `System`, proveedor `USER32` | 1074 | Un proceso pidió apagar o reiniciar: proceso, usuario, motivo | Siempre |
| `Security` | 4648 | Se intentó un inicio de sesión con credenciales explícitas: el proceso, la cuenta usada, el servidor de destino | Audit Logon está activo |
| `Security` | 5145 | Se comprobó el acceso a un fichero o pipe de un recurso compartido: recurso, nombre relativo, dirección del cliente | **Audit Detailed File Share** está activo |
| `Security` | 1102 | Se borró el registro de auditoría, con la cuenta | Siempre |
| `System` | 104 | Se borró otro registro: canal, cuenta | Siempre |
| `Application`, proveedor `MSSQLSERVER` o `MSSQL$<instancia>` | 15457 | Cambió una opción de configuración de SQL Server: nombre, valor anterior, valor nuevo | SQL Server está instalado |

Notas sobre el mecanismo de tres de ellas:

- **BITS** es el servicio de transferencia en segundo plano de Windows. `bitsadmin /transfer` y `Start-BitsTransfer` crean trabajos. Quien descarga es el servicio, no la herramienta: la URL está en estos eventos.
- **El 5145 sobre `IPC$`** muestra la llegada de una ejecución remota. Crear un servicio en remoto abre el pipe `svcctl`. Crear una tarea en remoto abre `atsvc`. PsExec abre pipes cuyo nombre empieza por `PSEXESVC`. El evento da la dirección del cliente.
- **El 15457 con `xp_cmdshell`** cambiado de 0 a 1 significa que SQL Server ya puede ejecutar comandos del sistema operativo. Esos comandos son hijos de `sqlservr.exe`.

## Qué se puede afirmar y qué no

Se puede afirmar:

- Que se permitió ejecutar un fichero, y a qué usuario (8002, 8003, 8005, 8006).
- Que se descargó una URL mediante BITS y cuántos bytes llegaron (59, 60).
- Que un programa estaba en ejecución en el momento en que falló (1000).
- Que un programa usó las credenciales de otra cuenta (4648), y desde qué dirección se abrió un pipe de ejecución remota (5145).
- Que se borró un registro, cuándo y con qué cuenta (1102, 104).

No se puede afirmar:

- **Que un fichero descargado se ejecutó** a partir de los eventos de BITS. Describen la transferencia.
- **Que un inicio de sesión tuvo éxito** a partir del 4648. Anota el intento en el equipo que lo hizo.
- **Qué se creó a través de un pipe** a partir del 5145. Hay que unirlo con el 7045 o el 4698 del mismo segundo.
- **Qué comandos se ejecutaron con `xp_cmdshell`** a partir del 15457. Solo anota el cambio de la opción.
- **Nada sobre el periodo anterior a un 1102 o un 104** en ese registro. Los eventos ya no están.

Retención: todos los canales sobrescriben sus eventos más antiguos al llenarse. El 5145 se escribe en cada comprobación de acceso a un recurso compartido, así que llena deprisa el registro Security.

## Ejemplo comentado

Filas reales de las colecciones públicas EVTX-to-MITRE-Attack y DeepBlueCLI, tal como las escribe caarea. Columnas mostradas: `timestamp`, `artifact`, `processname`, `subject_username`, `commandline`.

| timestamp | artifact | processname | subject_username | commandline |
|-----------|----------|-------------|------------------|-------------|
| `2021-10-21T18:05:47.899173Z` | `evtx:bits:60` | `BITS Transfer` | `NT AUTHORITY\SYSTEM` | `BITS transfer stopped: https://releases.ubuntu.com/20.04.3/ubuntu-20.04.3-desktop-amd64.iso (2497476607 bytes)` |
| `2020-08-01T21:32:10.598291Z` | `evtx:mssql:15457` | `sqlservr.exe` | `S-1-5-21-4230534742-2542757381-3142984815-1111` | `SQL Server option 'xp_cmdshell' changed from 0 to 1` |
| `2021-03-26T16:17:29.210562Z` | `evtx:1102` | `Security.evtx` | `OFFSEC\admmig` | `Event log cleared: Security` |
| `2016-08-18T20:11:24.000000Z` | `evtx:1000` | `C:\Windows\system32\rundll32.exe` | | `Application crash: rundll32.exe 6.1.7600.16385 faulting module KERNELBASE.dll exception c0000005` |

- Fila 1: llegaron 2,5 GB desde esa URL mediante BITS. En las filas 59 y 60, `processname` es el nombre del trabajo.
- Fila 2: se activó `xp_cmdshell`. El usuario es un SID porque el evento solo da el SID.
- Fila 3: `OFFSEC\admmig` borró el registro Security. En una fila 1102 o 104, `processname` es el registro borrado.
- Fila 4: `rundll32.exe` estaba en ejecución a las 20:11:24 y falló con una violación de acceso (`c0000005`).

## Cómo lo lee caarea

Valores de `artifact`: `evtx:applocker:<id>` (8002 a 8007, 8020 a 8022), `evtx:bits:3`, `evtx:bits:4`, `evtx:bits:59`, `evtx:bits:60`, `evtx:shell:9707`, `evtx:shell:9708`, `evtx:msi:<id>` (1033, 1034, 1040, 11707, 11708, 11724), `evtx:1000`, `evtx:1001`, `evtx:1074`, `evtx:4648`, `evtx:5145`, `evtx:1102`, `evtx:104` y `evtx:mssql:15457`.

- AppLocker: `processname` es la ruta del fichero y `commandline` es `AppLocker allowed`, `AppLocker audit: would be blocked` o `AppLocker blocked`, con el nombre de la regla, la ruta y el firmante si el fichero está firmado.
- 4648: `processname` es el programa que usó las credenciales y `target_username`, la cuenta usada.
- 5145: caarea solo conserva los eventos sobre `IPC$` cuyo pipe es `svcctl`, `atsvc` o `winreg`, o empieza por `PSEXESVC`, `PAExec`, `RemCom`, `CSExec`, o por los prefijos por defecto de Cobalt Strike `msse-`, `postex_`, `status_`, `msagent_`. El resto de eventos 5145 se descarta.
- En varias filas `parentprocessname` es una etiqueta fija (`explorer.exe`, `msiexec.exe`, `WerFault.exe`, `wevtutil.exe / Clear-EventLog`), no un padre leído del evento.

```bash
caarea -d <carpeta> -o timeline.csv
```

Más en [caarea: qué se ejecutó en esa máquina](/es/tools/caarea-execution/).

## Referencia rápida

| Hecho | Evento |
|-------|--------|
| Un fichero permitido o bloqueado | AppLocker 8002 / 8003 (se ejecutó), 8004 (bloqueado) |
| Una descarga en segundo plano | BITS 59 / 60 (URL), 3 (quién creó el trabajo) |
| Un comando de una clave Run en el inicio de sesión | Shell-Core 9707 |
| Una instalación | MsiInstaller 1040, 1033, 11707 |
| Un fallo | Application Error 1000, WER 1001 |
| Una petición de apagado o reinicio | USER32 1074 |
| Un programa que usa otras credenciales | Security 4648 |
| El origen de una ejecución remota | Security 5145 sobre `IPC$` |
| Un registro borrado | Security 1102, System 104 |
| `xp_cmdshell` activado | SQL Server 15457 |
