---
layout: post
title: "Microsoft Defender como testigo de ejecución: eventos Operational y MPLog"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 170
lang: es
ref: windows-defender-execution-traces
tags: [windows, defender, ejecucion, artefactos]
description: "Página de referencia de Microsoft Defender como fuente de ejecución: los eventos Operational 1006-1008, 1015, 1116-1119, 5001 y 5007, y los registros de soporte MPLog, con lo que demuestra cada uno y cómo los escribe caarea."
comments: true
---

Microsoft Defender Antivirus anota lo que detecta, lo que hace con ello y cuándo se cambia su protección. Además guarda unos registros de soporte en texto que nombran procesos para los que trabajó, con su PID. El analista usa las dos fuentes para una pregunta: **qué fichero o proceso vio Defender en este equipo, cuándo, y si alguien desactivó Defender o le ordenó ignorar una ruta**.

## Dónde está

| Fuente | Ubicación | Existe cuando |
|--------|-----------|---------------|
| `Microsoft-Windows-Windows Defender/Operational` | `C:\Windows\System32\winevt\Logs\Microsoft-Windows-Windows Defender%4Operational.evtx` | Defender Antivirus está en funcionamiento. No hace falta ninguna directiva de auditoría |
| Registros de soporte | `C:\ProgramData\Microsoft\Windows Defender\Support\MPLog-*.log` y `MPDetection-*.log` | Defender Antivirus está en funcionamiento |

Los registros de soporte son ficheros de texto, en UTF-16 en la mayoría de las versiones. No son registros de eventos: borrar el canal de eventos no los toca.

## Qué registra

| Evento | Significado | Campos que importan |
|--------|-------------|---------------------|
| 1116 | La plataforma antimalware detectó malware | `Threat Name`, `Category Name`, `Path`, `Process Name`, `Detection User`, `Action Name` |
| 1117 | La plataforma aplicó una acción sobre la amenaza | Los mismos, con la acción aplicada (cuarentena, eliminación) |
| 1118 / 1119 | La acción falló / falló con un error crítico | `Threat Name`, `Path` |
| 1006 / 1007 / 1008 | Forma antigua de los mismos tres hechos: malware encontrado, acción aplicada, acción fallida | `Threat Name`, `Path` |
| 1015 | Comportamiento sospechoso detectado | `Threat Name`, `Process Name`, `Path` |
| 5001 | Se desactivó la protección en tiempo real | No hacen falta |
| 5007 | Cambió la configuración | `Old Value`, `New Value` (ruta de registro y dato) |

Cómo se leen:

- **`Path`** es lo detectado. Un fichero aparece como `file:_C:\Users\alice\Downloads\tool.exe`.
- **`Process Name`** es el proceso a través del cual Defender se encontró con la amenaza. Si el fichero se detecta al abrir una carpeta, es `explorer.exe`. No es el fichero detectado.
- **5007 con una exclusión**: el valor nuevo es una ruta de registro bajo `HKLM\SOFTWARE\Microsoft\Windows Defender\Exclusions\`. `...\Exclusions\Paths\C:\TOOLS = 0x0` significa que Defender deja de analizar `C:\TOOLS`.

Los ficheros MPLog contienen muchos tipos de línea. Tres sirven para ejecución:

- **Líneas con `ProcessImageName:`**. Defender informa del trabajo de análisis que hizo por cuenta de un proceso: ruta de la imagen, `Pid`, y las cifras `TotalTime`, `Count` y `EstimatedImpact`.
- **Bloques entre `BEGIN BM telemetry` y `END BM telemetry`**. Un informe de monitorización de comportamiento sobre un proceso: `ImagePath`, `ProcessID`, `ProcessCreationTime`, el nombre del informe y el id de su firma.
- **Líneas de detección** (empiezan por `DETECTION` o contienen `Threat Name`), con la amenaza y la ruta `file:`.

## Qué se puede afirmar y qué no

Se puede afirmar:

- Que un fichero con esa ruta estaba en el equipo y Defender lo identificó como esa amenaza en ese momento (1116, 1006).
- Que Defender lo eliminó o lo puso en cuarentena, o que no pudo (1117, 1118, 1119).
- Que un proceso con esa ruta de imagen y ese PID estaba en ejecución (línea `ProcessImageName` de MPLog, bloque de monitorización de comportamiento). Vale aunque no se detectara nada.
- Que la protección en tiempo real se desactivó, o que se añadió una exclusión, en ese momento (5001, 5007).

No se puede afirmar:

- **Que un fichero detectado se ejecutó.** Un 1116 sobre un fichero demuestra que el fichero estaba ahí y que se analizó. La ejecución necesita otra fuente, o un 1015, que trata del comportamiento de un proceso.
- **Que un fichero estaba limpio** porque no haya detección. Primero hay que mirar el 5001 y el 5007: con la protección desactivada o la carpeta excluida no hay nada que registrar.
- **Que un proceso no se ejecutó** porque MPLog no lo nombre. MPLog solo nombra los procesos que aparecen en esas líneas.
- **Que un bloque de monitorización de comportamiento es una detección.** Es telemetría sobre un proceso. No dice que el proceso sea malicioso.

Retención: el canal Operational sobrescribe sus eventos más antiguos al llenarse, y borrarlo deja el evento 104 en el registro System. Los ficheros MPLog quedan en la carpeta `Support` como ficheros aparte. Si Defender Antivirus no es el antivirus activo del equipo, no hay detecciones que leer.

## Ejemplo comentado

Filas reales de la colección pública EVTX-to-MITRE-Attack, tal como las escribe caarea. Columnas mostradas: `timestamp`, `artifact`, `processname`, `subject_username`, `commandline`.

| timestamp | artifact | processname | subject_username | commandline |
|-----------|----------|-------------|------------------|-------------|
| `2020-12-11T12:28:01.566292Z` | `evtx:defender:1116` | `C:\Windows\explorer.exe` | `OFFSEC\admmig` | `Defender detection: HackTool:Win32/Mimikatz.D [Tool] file:_C:\Users\admmig\Documents\mimikatz.exe -> Not Applicable` |
| `2020-12-11T12:28:44.271182Z` | `evtx:defender:1117` | `C:\Windows\explorer.exe` | `OFFSEC\admmig` | `Defender action: HackTool:Win32/Mimikatz.D [Tool] file:_C:\Users\admmig\Documents\mimikatz.exe -> Quarantine` |
| `2020-12-16T08:44:27.222824Z` | `evtx:defender:5007` | | `NT AUTHORITY\SYSTEM` | `Defender setting changed: (none) -> HKLM\SOFTWARE\Microsoft\Windows Defender\Exclusions\Paths\C:\TOOLS\mimikatz = 0x0` |

- Filas 1 y 2: `mimikatz.exe` estaba en la carpeta Documents de `admmig` y pasó a cuarentena 43 segundos después de la detección. `processname` es `explorer.exe`: las filas no muestran a `mimikatz.exe` en ejecución.
- Fila 3, cinco días después: se añade una exclusión para `C:\TOOLS\mimikatz`. El valor anterior es `(none)`, así que la entrada es nueva. Desde ese momento, que falte una detección en esa carpeta no significa nada.

Dos filas de MPLog sobre un mismo proceso, con valores inventados (equipo `WS01`):

```text
timestamp                    artifact                processname             pid   commandline
2026-03-10T08:59:40.511000Z  defender:mplog:bm       C:\Users\Public\rc.exe  4242  Defender behaviour-monitoring telemetry: Behavior:Win32/Example.A | signature 1234567890 | session 1 | reported 03-10-2026 10:01:30 (local)
2026-03-10T09:01:02.123000Z  defender:mplog:process  C:\Users\Public\rc.exe  4242  Defender scanned on behalf of process: impact 2% total 15 count 3
```

La primera fila lleva la fecha del `ProcessCreationTime` del bloque: `rc.exe`, PID 4242, arrancó a las 08:59:40 UTC. La hora a la que Defender escribió el informe va dentro del texto, en la hora local del equipo. La segunda fila lleva la fecha de su línea de log: el proceso estaba en ejecución a las 09:01:02.

## Cómo lo lee caarea

Valores de `artifact`: `evtx:defender:<id>` para 1006, 1007, 1008, 1015, 1116, 1117, 1118, 1119, 5001 y 5007; y de los registros de soporte, `defender:mplog:process`, `defender:mplog:bm` y `defender:detection`.

- Eventos: `processname` = `Process Name`, `subject_username` = `Detection User` (la cuenta del evento si ese campo está vacío). `commandline` es una frase con la amenaza, la categoría entre corchetes, la ruta y la acción después de `->`.
- `defender:mplog:process`: una fila por cada línea `ProcessImageName`, con el PID.
- `defender:mplog:bm`: una fila por cada bloque que nombra una imagen. La fecha es el `ProcessCreationTime`; si el bloque no lo trae, la de la línea de log anterior.
- `defender:detection`: una fila por línea de detección. `processname` es la ruta que sigue a `file:` y `commandline` es la línea entera.
- En todas, `parentprocessname` es el texto fijo `MsMpEng.exe`. Es una etiqueta, no un padre leído de la evidencia.

```bash
caarea -d <carpeta> -o timeline.csv
```

Más en [caarea: qué se ejecutó en esa máquina](/es/tools/caarea-execution/).

## Referencia rápida

| Elemento | Valor |
|----------|-------|
| Registro | `Microsoft-Windows-Windows Defender%4Operational.evtx` |
| Detección / acción | 1116 / 1117 (antiguos: 1006 / 1007) |
| Acción fallida | 1118, 1119 (antiguo: 1008) |
| Comportamiento | 1015 |
| Protección desactivada / ajuste cambiado | 5001 / 5007 (exclusiones bajo `...\Windows Defender\Exclusions\`) |
| Registros de soporte | `C:\ProgramData\Microsoft\Windows Defender\Support\MPLog-*.log`, `MPDetection-*.log` |
| Una detección no es una ejecución | `Process Name` es el proceso que tocó el fichero |
| `artifact` en caarea | `evtx:defender:<id>`, `defender:mplog:process`, `defender:mplog:bm`, `defender:detection` |
