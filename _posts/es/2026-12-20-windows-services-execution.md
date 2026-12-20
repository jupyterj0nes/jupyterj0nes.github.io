---
layout: post
title: "Servicios de Windows como ejecución: 7045, 4697 y la clave Services"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 140
lang: es
ref: windows-services-execution
tags: [windows, services, ejecucion, artefactos]
description: "Página de referencia de los servicios como artefacto de ejecución: System 7045, Security 4697, los eventos de estado y de fallo, la clave Services del registro y lo que dejan las herramientas tipo PsExec."
comments: true
---

Un servicio de Windows es un programa que arranca el Service Control Manager (`services.exe`), normalmente como `LocalSystem`. Instalar un servicio y arrancarlo es una forma de ejecutar un comando con los máximos privilegios, en local o en un equipo remoto. Los eventos y la clave de registro de esta página responden a una pregunta: **qué servicio se instaló en este equipo, qué programa ejecuta y si llegó a arrancar**.

## Dónde está

| Fuente | Ubicación | Existe cuando |
|--------|-----------|---------------|
| Registro System, proveedor `Service Control Manager` | `C:\Windows\System32\winevt\Logs\System.evtx` | Siempre. El 7045 no necesita ningún ajuste |
| Registro Security, evento 4697 | `Security.evtx` | La subcategoría de auditoría **Audit Security System Extension** está en Success |
| Registro de Windows | `HKLM\SYSTEM\CurrentControlSet\Services\<nombre>` (fichero `C:\Windows\System32\config\SYSTEM`) | Siempre, mientras el servicio exista |

## Qué registra

| Evento | Registro | Significado | Campos que importan |
|--------|----------|-------------|---------------------|
| 7045 | System | Se instaló un servicio | `ServiceName`, `ImagePath`, `ServiceType`, `StartType`, `AccountName` |
| 4697 | Security | Se instaló un servicio | `ServiceName`, `ServiceFileName`, `ServiceAccount`, y el **subject**: la cuenta que lo instaló |
| 7036 | System | Un servicio pasó al estado running o stopped | Nombre del servicio, estado |
| 7034 | System | Un servicio terminó de forma inesperada | Nombre del servicio, número de veces |
| 7031 | System | Un servicio terminó de forma inesperada, y la acción de recuperación aplicada | Nombre del servicio, contador, acción |
| 7000 | System | Un servicio no pudo arrancar | Nombre del servicio, error |
| 7009 | System | Un servicio no respondió a la orden de arranque antes del tiempo límite | Nombre del servicio, tiempo límite en ms |
| 7040 | System | Cambió el tipo de inicio de un servicio | Nombre del servicio, tipo anterior y nuevo |

La diferencia entre los dos eventos de instalación: el 7045 da la cuenta **con la que corre** el servicio. El 4697 da además la cuenta que lo **creó**.

En el registro, cada servicio es una clave con estos valores:

- **`ImagePath`**: el programa y sus argumentos. Esto es lo que se ejecuta.
- **`Parameters\ServiceDll`**: en un servicio alojado en `svchost.exe`, `ImagePath` solo vale `svchost.exe -k <grupo>`. El código que se ejecuta es la DLL que figura aquí.
- `DisplayName`, `Start`, `Type`, `ObjectName` (la cuenta).

La clave tiene una fecha de última escritura. Es la última vez que cambió la clave, que no siempre coincide con el día en que se creó el servicio.

## Qué dejan las herramientas de ejecución remota

PsExec copia `PSEXESVC.exe` a `C:\Windows` en el destino, instala un servicio llamado `PSEXESVC` que lo ejecuta y elimina el servicio al terminar. El destino registra un 7045 con `ImagePath` = `%SystemRoot%\PSEXESVC.exe`.

Otras herramientas no copian ningún binario. Instalan un servicio cuya imagen **es el comando**: `%COMSPEC% /Q /c <comando>`. `cmd.exe` ejecuta el comando y termina. Nunca responde al Service Control Manager como lo hace un servicio real, así que 30 segundos después el registro System recibe un 7009 y un 7000 de ese servicio. El comando ya se ha ejecutado. Un 7045 con `%COMSPEC%` o `cmd.exe /c` en `ImagePath`, un nombre de servicio aleatorio y un 7009 a continuación es esta técnica.

## Qué se puede afirmar y qué no

Se puede afirmar:

- Que se instaló un servicio con ese nombre y ese programa en ese momento (7045), y con qué cuenta (4697).
- Que el servicio arrancó o se paró (7036), o que el arranque falló (7000, 7009).

No se puede afirmar:

- **Que el programa se ejecutó** solo con el 7045. El 7045 es la instalación. Hay que buscar el 7036, el 7009 o un evento de creación de procesos.
- **Quién lo instaló** a partir del 7045. `AccountName` es la cuenta con la que corre el servicio.
- **Cuándo se creó el servicio** solo con la clave de registro.
- **Que un servicio no existió nunca** porque no esté su clave. Al eliminar el servicio se elimina la clave. El 7045 sigue en el registro System.

Retención: el registro System sobrescribe sus eventos más antiguos al llenarse. Borrarlo escribe el evento 104; borrar Security escribe el 1102.

## Ejemplo comentado

Filas reales de la colección pública EVTX-to-MITRE-Attack, tal como las escribe caarea. Columnas mostradas: `timestamp`, `artifact`, `processname`, `subject_username`, `target_username`, `commandline`.

| timestamp | artifact | processname | subject_username | target_username | commandline |
|-----------|----------|-------------|------------------|-----------------|-------------|
| `2021-12-13T12:55:45.250084Z` | `evtx:7045` | `BTOBTO` | `LocalSystem` | `demand start` | `%COMSPEC% /Q /c echo cd  ^> \\127.0.0.1\C$\__output 2^>^&1 > %TEMP%\execute.bat & %COMSPEC% /Q /c %TEMP%\execute.bat & del %TEMP%\execute.bat` |
| `2021-12-13T12:55:45.250905Z` | `evtx:4697` | `BTOBTO` | `OFFSEC\admmig` | `LocalSystem` | (la misma) |
| `2021-10-25T12:08:13.536985Z` | `evtx:7009` | `gdKhvCScykzNFZKd` | | | `Service did not answer the start request within 30000 ms` |
| `2021-04-21T09:40:32.363393Z` | `evtx:4697` | `PSEXESVC` | `OFFSEC\admmig` | `LocalSystem` | `%SystemRoot%\PSEXESVC.exe` |
| `2021-04-21T09:40:32.501669Z` | `evtx:5145` | `PSEXESVC` | `OFFSEC\admmig` | | `Pipe PSEXESVC opened over SMB from 10.23.42.22: PsExec's service` |

- Las filas 1 y 2 son una misma instalación vista por dos registros. La imagen es un comando: escribe la salida de `cd` en un fichero del recurso `C$`. Solo la fila 2 nombra la cuenta que lo hizo, `OFFSEC\admmig`. Con `--hunt`, las dos filas son `significant`: `rule CMD-SERVICE-COMMAND (high): a new service whose program is a command line`.
- La fila 3 es el tiempo límite agotado de un servicio con nombre aleatorio, en otro equipo.
- Las filas 4 y 5 son una ejecución de PsExec vista en el destino: se instala el servicio y 138 milisegundos después se abre su pipe desde `10.23.42.22`. Esa dirección es el equipo desde el que llegó el comando.

Atención a las columnas: en una fila 7045, `subject_username` es la cuenta con la que corre el servicio y `target_username` lleva el tipo de inicio. En una fila 4697, `subject_username` es quien lo instaló y `target_username` es la cuenta del servicio.

## Cómo lo lee caarea

Valores de `artifact`: `evtx:7045`, `evtx:4697`, `evtx:7034`, `evtx:7036`, `evtx:7000`, `evtx:7009`, `evtx:7031`, `evtx:7040` y `registry:services`.

- 7045 y 4697: `processname` es el nombre del servicio y `commandline` es la ruta de la imagen. `parentprocessname` es el texto fijo `services.exe`.
- El 7040 solo se conserva cuando el tipo de inicio anterior o el nuevo es `disabled`.
- `registry:services`: una fila por cada clave de servicio que tenga `ImagePath` o `ServiceDll`. La fecha es la de última escritura de la clave. `processname` es el `ImagePath` (el `ServiceDll` si no hay `ImagePath`) y `commandline` es `Service: <nombre>, Display: <nombre visible>, Dll: <ServiceDll>`.

```bash
caarea -d <carpeta> -o timeline.csv --hunt
```

Más en [caarea: qué se ejecutó en esa máquina](/es/tools/caarea-execution/).

## Referencia rápida

| Elemento | Valor |
|----------|-------|
| Instalación | System 7045 (por defecto), Security 4697 (requiere directiva de auditoría) |
| Quién lo instaló | Solo el 4697 |
| Arranque / parada | 7036 |
| Fallos | 7000, 7009, 7031, 7034 |
| Registro | `SYSTEM\CurrentControlSet\Services\<nombre>`: `ImagePath`, `Parameters\ServiceDll` |
| Comando como servicio | `ImagePath` con `%COMSPEC% /c` o `cmd.exe /c`, y después un 7009 |
| PsExec | Servicio `PSEXESVC`, `C:\Windows\PSEXESVC.exe` |
| `artifact` en caarea | `evtx:7045`, `evtx:4697`, `evtx:7034`, `evtx:7036`, `evtx:7000`, `evtx:7009`, `evtx:7031`, `evtx:7040`, `registry:services` |
