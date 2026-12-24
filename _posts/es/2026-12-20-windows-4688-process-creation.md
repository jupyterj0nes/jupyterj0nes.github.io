---
layout: post
title: "Security 4688 y 4689: creación y fin de procesos"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 110
lang: es
ref: windows-4688-process-creation
tags: [windows, event-4688, ejecucion, artefactos]
description: "PID creador, línea de comandos, identidad de usuario y límites de la auditoría de procesos en Windows."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

El primer escollo al cruzar 4688 con Sysmon suele ser la base numérica. Un PID como 0xF48 en Security y 3912 en decimal pueden identificar el mismo proceso. Falta comprobar equipo y hora.

## Dónde está

- Canal `Security`, fichero `C:\Windows\System32\winevt\Logs\Security.evtx`, proveedor `Microsoft-Windows-Security-Auditing`.
- El 4688 solo se escribe si la subcategoría de auditoría **Audit Process Creation** (directiva de auditoría avanzada, categoría *Detailed Tracking*) está en Success. El 4689 necesita **Audit Process Termination**.
- La línea de comandos es un ajuste aparte: GPO *Computer Configuration > Administrative Templates > System > Audit Process Creation > Include command line in process creation events*. En el registro es `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit\ProcessCreationIncludeCmdLine_Enabled = 1`. El ajuste existe desde Windows 8.1 y Server 2012 R2; los sistemas anteriores lo recibieron con la actualización KB3004375.

En un equipo en vivo, `auditpol /get /category:"Detailed Tracking"` muestra si las dos subcategorías están activas.

## Qué registra

| Evento | Significado | Campos que importan |
|--------|-------------|---------------------|
| 4688 | Se ha creado un proceso | `NewProcessName`, `NewProcessId`, `ProcessId` (el creador), `CommandLine`, `SubjectUserName` / `SubjectDomainName`, `TargetUserName`, `ParentProcessName`, `TokenElevationType`, `MandatoryLabel` |
| 4689 | Un proceso ha terminado | `ProcessName`, `ProcessId`, `Status` (código de salida), `SubjectUserName` |
| 4608 | Windows está arrancando | Sin campos de proceso. Marca un arranque |

Cómo se leen los campos del 4688:

- **`NewProcessId` es el proceso nuevo. `ProcessId` es el proceso que lo creó.** Los dos van en hexadecimal (`0xb1c` es 2844).
- **`SubjectUserName`** es la cuenta del creador. **`TargetUserName`** se rellena cuando el proceso nuevo corre con otra cuenta, por ejemplo con `runas`. Existe desde Windows 10 y Server 2016.
- **`ParentProcessName`** solo existe desde Windows 10 y Server 2016. Los sistemas anteriores dan únicamente el PID del creador. Para ponerle nombre hay que buscar el último 4688 anterior al hijo cuyo `NewProcessId` sea ese PID, dentro del mismo arranque.
- **`TokenElevationType`**: `%%1936` es un token completo en un sistema o cuenta sin separación de UAC, `%%1937` es un token elevado, `%%1938` es un token limitado.
- **`MandatoryLabel`** es el nivel de integridad en forma de SID: `S-1-16-8192` Medium, `S-1-16-12288` High, `S-1-16-16384` System.

Windows reutiliza los PID. Un PID identifica a un proceso solo entre su 4688 y su 4689, y nunca de un arranque a otro. El 4608 es la marca de arranque: todos los PID anteriores pertenecen a procesos que ya no existen.

## Qué puedo atribuir al PID creador

Se puede afirmar:

- Que el proceso se creó en ese momento, con esa cuenta y desde ese PID creador.
- La línea de comandos exacta, si su auditoría estaba activa.
- Cuándo terminó el proceso y con qué código de salida, si hay 4689.

No se puede afirmar:

- **Qué fichero era.** El evento no lleva hash. Un binario renombrado aparece con su nombre nuevo.
- **Qué hizo el proceso** después de arrancar.
- **Que algo no se ejecutó.** La subcategoría no viene activada, así que un equipo con la directiva por defecto no tiene ningún 4688. Primero hay que comprobar la directiva y el periodo que cubre el registro.
- **Que un proceso no tenía argumentos** porque `CommandLine` esté vacío. Un campo vacío significa que el ajuste de línea de comandos estaba desactivado.

Retención: el registro Security tiene un tamaño máximo (20 MB por defecto) y, cuando se llena, sobrescribe los eventos más antiguos. La auditoría de procesos genera muchos eventos, así que el registro puede cubrir un periodo corto. Conviene mirar el primer y el último evento antes de sacar conclusiones sobre una fecha.

Borrar el registro escribe el evento 1102 con la cuenta que lo hizo. Cambiar la directiva de auditoría, por ejemplo con `auditpol`, escribe el evento 4719.

## Ejemplo comentado

Tres filas reales de colecciones públicas de muestras (DeepBlueCLI, EVTX-to-MITRE-Attack y EVTX-ATTACK-SAMPLES), tal como las escribe caarea. Columnas mostradas: `timestamp`, `processname`, `parentprocessname`, `subject_username`, `pid`, `commandline`.

| timestamp | processname | parentprocessname | subject_username | pid | commandline |
|-----------|-------------|-------------------|------------------|-----|-------------|
| `2016-08-18T16:59:20.029195Z` | `C:\Windows\System32\more.com` | `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe (PID: 1432)` | `IE10WIN7\IEUser` | 2628 | `"C:\Windows\system32\more.com"` |
| `2020-07-09T19:07:25.706014Z` | `C:\Windows\System32\wevtutil.exe` | | `OFFSEC\admmig` | 2844 | `"C:\Windows\system32\wevtutil.exe"  cl Security` |
| `2021-12-07T17:33:01.397814Z` | `\Device\Mup\VBoxSvr\Users\bouss\Downloads\MalSeclogon-master\x64\Debug\MalSeclogon.exe` | `C:\Windows\System32\cmd.exe` | `MSEDGEWIN10\IEUser` | 8612 | `N/A` |

- La fila 1 es de un Windows 7. El evento no trae el nombre del padre. caarea encontró en el mismo registro el 4688 del PID 1432 y escribió su nombre, con `(PID: 1432)` para indicar que el nombre se ha resuelto y no se ha leído del evento.
- La fila 2 tiene la auditoría de línea de comandos activa. El comando borra el registro Security. Con `--hunt`, la fila recibe `hunt = significant` y `hunt_why` empieza por `rule CMD-LOG-CLEAR (high)`. El padre está vacío: el evento no lo nombra y el 4688 del creador no está en el registro.
- La fila 3 es de un Windows 10, con el nombre del padre en el evento y la línea de comandos sin auditar: `commandline` vale `N/A`. La ruta empieza por `\Device\Mup\`, así que el ejecutable se lanzó desde un recurso de red.

Una fila 4689 lleva el mismo `processname` y `pid`, y su `commandline` es `Process exited (status 0x0)`.

## Lectura del CSV de CAAREA

caarea lee todos los `.evtx` de la evidencia y se queda con estos eventos por proveedor e id. Escribe tres valores de `artifact`: `evtx:4688`, `evtx:4689` y `evtx:4608`.

- `processname` es `NewProcessName`, `pid` es `NewProcessId` en decimal, `commandline` es `CommandLine` (`N/A` si no existe).
- `subject_username` es el `DOMINIO\usuario` del creador, `target_username` es la cuenta de destino.
- `parentprocessname` es `ParentProcessName`, o el nombre resuelto con `(PID: n)`.

```bash
caarea -d <carpeta> -o timeline.csv --hunt
```

`--hunt` aplica a estas filas las reglas de línea de comandos y de relación padre-hijo. El detalle está en [CAAREA en dos minutos](/es/tools/caarea-execution/).

## Referencia rápida

| Elemento | Valor |
|----------|-------|
| Registro | `Security.evtx` |
| Eventos | 4688 creación, 4689 fin, 4608 arranque |
| Requiere | Audit Process Creation / Audit Process Termination (Success) |
| Línea de comandos | GPO *Include command line in process creation events* |
| Nombre del padre | Solo desde Windows 10 / Server 2016 |
| Activo por defecto | No |
| Sin hash | El fichero solo se identifica por la ruta |
| Borrado | Evento 1102 |
| `artifact` en caarea | `evtx:4688`, `evtx:4689`, `evtx:4608` |

**Referencias** · [4688](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4688) · [4689](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4689)
