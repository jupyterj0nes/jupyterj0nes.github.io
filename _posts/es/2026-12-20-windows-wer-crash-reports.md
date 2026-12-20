---
layout: post
title: "Windows Error Reporting: un fallo demuestra que el programa se ejecutó"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 200
lang: es
ref: windows-wer-crash-reports
tags: [windows, wer, ejecucion, artefactos]
description: "Los ficheros Report.wer y los eventos Application Error 1000 y Windows Error Reporting 1001: qué registra un informe de fallo, qué demuestra sobre la ejecución y cómo lo lee caarea."
comments: true
---

Cuando un programa falla o deja de responder, Windows Error Reporting (WER) escribe un fichero de informe y dos eventos en el log Application. Para fallar, un proceso tiene que estar en ejecución. Por eso cada informe responde a una pregunta: **qué programa estaba en ejecución en ese momento y desde qué ruta**. Las herramientas escritas con prisa, los exploits y el código inyectado fallan a menudo, y el informe sigue en disco cuando el proceso ya no existe.

## Dónde está

| Fuente | Ruta |
|--------|------|
| Informes del sistema | `C:\ProgramData\Microsoft\Windows\WER\ReportArchive\<carpeta>\Report.wer` y `...\WER\ReportQueue\<carpeta>\Report.wer` |
| Informes por usuario | `C:\Users\<usuario>\AppData\Local\Microsoft\Windows\WER\ReportArchive\` y `ReportQueue\` |
| Eventos | `C:\Windows\System32\winevt\Logs\Application.evtx`: evento 1000, proveedor `Application Error`; evento 1001, proveedor `Windows Error Reporting` |

`ReportQueue` contiene los informes pendientes de envío. `ReportArchive` contiene los ya procesados. El nombre de la carpeta empieza por el tipo de informe y el programa, por ejemplo `AppCrash_svc_update.exe_...`.

WER viene activado. Se puede desactivar por directiva o con el valor `Disabled = 1` en `HKLM\SOFTWARE\Microsoft\Windows\Windows Error Reporting`. Si está desactivado no hay informes.

## Qué registra

`Report.wer` es un fichero de texto en UTF-16, con una línea `Clave=Valor` por dato.

| Clave | Significado |
|-------|-------------|
| `EventType` | Tipo de fallo: `APPCRASH`, `BEX`, `CLR20r3` (.NET), `AppHangB1` (no responde)... |
| `EventTime` | Cuándo ocurrió el fallo. Es un FILETIME escrito como número decimal, en **UTC** |
| `UploadTime` | Cuándo se envió el informe, mismo formato |
| `Sig[n].Name`, `Sig[n].Value` | La firma del problema. En `APPCRASH`: nombre, versión y timestamp de la aplicación; nombre, versión y timestamp del módulo que falla; código de excepción; desplazamiento de la excepción |
| `AppName`, `AppPath` | Nombre visible y ruta completa del programa |
| `TargetAppId` | Identificador del programa. Termina en el nombre del ejecutable. En Windows 10 y posteriores su segmento central es `0000` seguido del SHA-1 del ejecutable |
| `AppSessionGuid` | Su primer grupo es el identificador del proceso, en hexadecimal |
| `FriendlyEventName` | Texto que se muestra al usuario (`Stopped working`) |
| `IsFatal` | `1` cuando el proceso terminó |
| `LoadedModule[n]` | Módulos cargados en el proceso cuando falló |

Los eventos llevan los mismos datos en campos posicionales:

| Evento | Campos |
|--------|--------|
| 1000 `Application Error` | Nombre de la aplicación, versión, módulo que falla, código de excepción, desplazamiento, identificador del proceso (hexadecimal), ruta de la aplicación, ruta del módulo |
| 1001 `Windows Error Reporting` | Nombre del evento (`APPCRASH`...), los valores de la firma de P1 a P10, las rutas de los ficheros adjuntos |

La hora de un evento es su `TimeCreated`, en UTC.

## Qué se puede afirmar y qué no

Se puede afirmar:

- Que ese programa estaba en ejecución en ese equipo en `EventTime`, desde `AppPath`.
- Qué módulo falló y con qué código de excepción. `c0000005` es una violación de acceso.
- Con un informe por usuario, a qué perfil pertenece.
- Con `LoadedModule[n]`, qué DLL había dentro del proceso. Una DLL cargada desde una carpeta temporal dentro de un proceso del sistema es una pista.

No se puede afirmar:

- Cuándo arrancó el proceso ni cuánto tiempo estuvo en ejecución. El informe da el momento del fallo.
- Qué hizo el programa antes de fallar.
- Que un programa no se ejecutó porque no hay informe. Solo se registran los fallos.

Retención: Windows elimina los informes antiguos, y el Liberador de espacio en disco ofrece borrarlos. No cuentes con un historial completo.

Qué hace un atacante: borra las carpetas `WER` o vacía el log Application. Son independientes. Vaciar el log deja los ficheros `Report.wer`, y borrar los ficheros deja los eventos.

## Un ejemplo resuelto

`C:\ProgramData\Microsoft\Windows\WER\ReportArchive\AppCrash_svc_update.exe_5e1c\Report.wer`:

```
Version=1
EventType=APPCRASH
EventTime=134407214502345670
Sig[0].Name=Application Name
Sig[0].Value=svc_update.exe
Sig[1].Name=Application Version
Sig[1].Value=0.0.0.0
Sig[2].Name=Application Timestamp
Sig[2].Value=6748f1c2
Sig[3].Name=Fault Module Name
Sig[3].Value=ntdll.dll
Sig[4].Name=Fault Module Version
Sig[4].Value=10.0.19041.5007
Sig[5].Name=Fault Module Timestamp
Sig[5].Value=5b6db230
Sig[6].Name=Exception Code
Sig[6].Value=c0000005
Sig[7].Name=Exception Offset
Sig[7].Value=000000000001a2b3
FriendlyEventName=Stopped working
AppSessionGuid=00001a2c-0001-0004-6a1e-0b2c4d65db01
AppName=svc_update.exe
AppPath=C:\Users\alice\AppData\Local\Temp\svc_update.exe
IsFatal=1
```

La fila que escribe caarea:

```csv
"2026-12-02T21:44:10.234567Z","WS01","wer",0,"live","","","C:\Users\alice\AppData\Local\Temp\svc_update.exe","WerFault.exe","","",6700,"WER APPCRASH (Stopped working): svc_update.exe | 0.0.0.0 | 6748f1c2 | ntdll.dll | 10.0.19041.5007 | 5b6db230 | c0000005 | 000000000001a2b3 | fatal","ProgramData/Microsoft/Windows/WER/ReportArchive/AppCrash_svc_update.exe_5e1c/Report.wer",,,,,
```

Cómo leerla:

- `timestamp` es `EventTime` convertido a UTC. `134407214502345670` es el 2 de diciembre de 2026 a las 21:44:10.
- `processname` es `AppPath`: un programa con nombre de actualizador de servicios que se ejecuta desde la carpeta temporal de un usuario.
- `pid` vale 6700, que es `1a2c` en hexadecimal, el primer grupo de `AppSessionGuid`. Sirve para localizar el mismo proceso en los eventos 4688 o Sysmon 1.
- `commandline` es el tipo de evento, el nombre visible y los valores de la firma en orden: aplicación, versión, timestamp, módulo, versión del módulo, timestamp del módulo, código de excepción, desplazamiento.
- `parentprocessname` vale `WerFault.exe`. Es el componente que escribió el informe, no el padre del proceso que falló.
- `subject_username` está vacío porque el informe está bajo `ProgramData`. Un informe bajo `C:\Users\alice\AppData\...` da `alice`.

## Cómo lo lee caarea

caarea lee todos los ficheros llamados `Report.wer`, en `ReportArchive` y `ReportQueue`, del sistema y de cada usuario, y los dos eventos del log Application.

| `artifact` | Fuente | Hora de la fila |
|------------|--------|-----------------|
| `wer` | `Report.wer` | `EventTime`; si falta, `UploadTime`; si faltan las dos, la última escritura del fichero |
| `evtx:1000` | Evento 1000, `Application Error` | `TimeCreated` del evento |
| `evtx:1001` | Evento 1001, `Windows Error Reporting` | `TimeCreated` del evento |

En `wer`, `processname` es `AppPath`. Si el informe no trae `AppPath`, es el último segmento de `TargetAppId`, después `AppName` y después el primer valor de la firma. En `evtx:1000`, `processname` es la ruta de la aplicación y `commandline` dice `Application crash: <nombre> <versión> faulting module <módulo> exception <código>`. En `evtx:1001`, `processname` es P1 y `commandline` empieza por `WER <nombre del evento>:`. caarea no escribe el SHA-1 de `TargetAppId`; hay que leerlo en el fichero.

Un fallo suele dar tres filas: una `wer`, una `evtx:1000` y una `evtx:1001`, próximas en el tiempo.

```bash
caarea -d <carpeta> -o timeline.csv
```

El resto de fuentes y opciones está en [caarea: qué se ejecutó en esa máquina](/es/tools/caarea-execution/).

## Referencia rápida

| | |
|---|---|
| **Ubicación** | `ProgramData\Microsoft\Windows\WER\ReportArchive` y `ReportQueue`; las mismas dos carpetas bajo `Users\<usuario>\AppData\Local\Microsoft\Windows\WER`; `Application.evtx` |
| **Responde a** | Qué programa estaba en ejecución cuando falló, desde qué ruta y con qué PID |
| **Fechas** | `EventTime` y `TimeCreated`, en UTC: el momento del fallo |
| **No registra** | El arranque del proceso, la línea de comandos, los programas que no fallaron |
| **Desactivación** | `HKLM\SOFTWARE\Microsoft\Windows\Windows Error Reporting\Disabled = 1` |
| **`artifact` en caarea** | `wer`, `evtx:1000`, `evtx:1001` |
