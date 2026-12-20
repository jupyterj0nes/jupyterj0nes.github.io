---
layout: post
title: "SRUM (SRUDB.dat): uso de recursos y de red por aplicación"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 60
lang: es
ref: windows-srum
tags: [windows, srum, ejecucion, artefactos]
description: "Página de referencia de SRUM: dónde está SRUDB.dat, las tablas de uso de recursos, uso de red y línea temporal de aplicaciones, qué significa cada timestamp y qué prueba una fila."
comments: true
---

SRUM (System Resource Usage Monitor) es un componente de Windows que mide lo que consume cada aplicación y lo guarda en una base de datos. La pregunta que responde es: **¿qué aplicación se ejecutó con qué cuenta, cuánta CPU y disco usó y cuántos bytes envió y recibió por la red, hora a hora?**

## Dónde está

```
C:\Windows\System32\sru\SRUDB.dat
```

Existe en Windows 8 y posteriores. El fichero es una base de datos ESE (Extensible Storage Engine). Entre dos escrituras en la base de datos, Windows mantiene las medidas más recientes en el registro, bajo `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\SRUM\Extensions`. Pasan a `SRUDB.dat` aproximadamente una vez por hora y al apagar.

Una base de datos copiada de un sistema encendido, o de un equipo que no se apagó limpiamente, está en estado «dirty»: algunas páginas no se consolidaron. Aun así se puede leer.

El uso forense de SRUM lo documentó públicamente Yogesh Khatri.

## Qué registra

Cada tipo de medida es una tabla cuyo nombre es un GUID. Esta página cubre las tres tablas que lee caarea y la tabla que traduce los identificadores:

| Tabla | Contenido |
|-------|-----------|
| `SruDbIdMapTable` | Traduce los `AppId` y `UserId` numéricos de las otras tablas a un nombre de aplicación o a un SID de usuario |
| `{D10CA2FE-6FCF-4F6D-848E-B2E99266FA89}` | Uso de recursos por aplicación |
| `{973F5D5C-1D90-4944-BE8E-24B94231A174}` | Uso de datos de red |
| `{5C8CF1C7-7257-4F13-B223-970EF5939312}` | Línea temporal de aplicaciones (Windows 10 versión 1709 y posteriores) |

Columnas que se usan de cada tabla:

| Tabla | Columna | Significado |
|-------|---------|-------------|
| Todas | `AppId`, `UserId` | Aplicación y cuenta, a través de `SruDbIdMapTable` |
| Uso de recursos | `TimeStamp` | Cuándo se escribió el registro. Cierra un periodo de aproximadamente una hora |
| Uso de recursos | `ForegroundCycleTime`, `BackgroundCycleTime` | Ciclos de CPU usados en primer y en segundo plano |
| Uso de recursos | `ForegroundBytesRead`, `BackgroundBytesRead`, `ForegroundBytesWritten`, `BackgroundBytesWritten` | Bytes leídos y escritos en disco |
| Uso de red | `TimeStamp` | Cuándo se escribió el registro |
| Uso de red | `BytesSent`, `BytesRecvd` | Bytes enviados y recibidos por la aplicación en el periodo |
| Uso de red | `InterfaceLuid` | Identificador de la interfaz de red |
| Línea temporal | `EndTime`, `DurationMS` | Fin del intervalo medido y su duración en milisegundos |

Las horas están en UTC. En las tablas de recursos y de red la hora es el momento de la escritura, **no el arranque del proceso**. Todos los registros escritos en la misma pasada comparten la misma hora.

El nombre de la aplicación tiene varias formas: una ruta completa de dispositivo (`\Device\HarddiskVolume2\Windows\System32\audiodg.exe`), un nombre de servicio (`BITS`, `Dhcp`) o un nombre de paquete.

## Qué puedes afirmar y qué no

Puedes afirmar:

- La aplicación se ejecutó en el periodo que termina en el timestamp. Un proceso tiene que ejecutarse para consumir CPU.
- La cuenta con la que se ejecutó, a partir del SID.
- Cuántos bytes leyó y escribió en disco, y cuántos envió y recibió por la red, en ese periodo. Un ejecutable desconocido que envía cientos de megabytes en una hora da la medida de una posible exfiltración.
- Con la línea temporal de aplicaciones: el inicio y la duración de un intervalo de actividad.

No puedes afirmar:

- El minuto exacto del arranque, con las tablas de recursos o de red. Conoces el periodo, de una hora aproximadamente.
- El destino del tráfico. SRUM tiene contadores de bytes, no direcciones ni puertos.
- La línea de comandos, el PID o el proceso padre.

Qué le afecta:

- Windows conserva un historial limitado, aproximadamente los últimos 30 a 60 días según la tabla.
- El último periodo antes de un apagado brusco puede estar solo en el registro y no en la base de datos.
- El fichero es del sistema. Borrarlo o sustituirlo requiere permisos de administrador.

## Ejemplo comentado

Tres filas reales, del `SRUDB.dat` de los datos de prueba públicos de plaso, tal como las escribe caarea:

```csv
"2017-11-05T11:32:00.000000Z","WKS-WIN732BITA","srum:app_resource",0,"live","","","\Device\HarddiskVolume2\Program Files\Windows Defender\NisSrv.exe","","NT AUTHORITY\LOCAL SERVICE","",0,"SRUM resource usage in the hour ending here: CPU cycles fg 4502845087 bg 0, read 184320 bytes, written 147456 bytes","SRUDB.dat",,,,,
"2017-11-05T11:32:00.000000Z","WKS-WIN732BITA","srum:network_usage",0,"live","","","BITS","","NT AUTHORITY\LOCAL SERVICE","",0,"SRUM network usage in the hour ending here: sent 1350 bytes, received 0 bytes (interface 1689399632855040)","SRUDB.dat",,,,,
"2017-12-31T13:09:00.002448Z","WKS-WIN732BITA","srum:app_timeline",0,"live","","","!!svchost.exe!2053/03/09:12:52:42!19aac![netsvcs] [Schedule]","","NT AUTHORITY\SYSTEM","",0,"SRUM app timeline: ran for 3600.0 s (until 2017-12-31T14:09:00.014448Z); flags 17826306","SRUDB.dat",,,,,
```

Cómo leerlas:

- Primera fila. `NisSrv.exe` se ejecutó como LOCAL SERVICE en el periodo que terminó a las 11:32 UTC. Usó CPU en primer plano, leyó 184.320 bytes y escribió 147.456. La ruta está en forma de dispositivo: `HarddiskVolume2` es el volumen, no una letra de unidad.
- Segunda fila. La misma hora de escritura. El servicio BITS envió 1.350 bytes y no recibió ninguno en ese periodo. Para saber a dónde fueron hace falta otra fuente (firewall, proxy, evento 3 de Sysmon).
- Tercera fila. Línea temporal de aplicaciones. La fila se coloca en el **inicio** del intervalo (13:09:00) y el texto da la duración (3.600 s) y el fin (14:09:00). En esta tabla el nombre de la aplicación viene en una forma compuesta que empieza por el nombre del ejecutable.
- Cuando el identificador no tiene traducción en `SruDbIdMapTable`, la columna muestra `#` y el número, por ejemplo `#2`.

## Cómo lo lee caarea

[caarea](/es/tools/caarea-execution/) lee `SRUDB.dat` con su propio lector ESE; no necesita que la base de datos se repare antes. Resuelve aplicaciones y usuarios con `SruDbIdMapTable` y escribe:

| `artifact` | Tabla | Hora de la fila |
|------------|-------|-----------------|
| `srum:app_resource` | Uso de recursos por aplicación | `TimeStamp` |
| `srum:network_usage` | Uso de datos de red | `TimeStamp`. Los registros con 0 bytes enviados y 0 recibidos se omiten |
| `srum:app_timeline` | Línea temporal de aplicaciones | `EndTime` menos `DurationMS`, es decir, el inicio |

No lee la tabla de conectividad de red ni las demás tablas de SRUM.

```bash
caarea -d <carpeta> -o timeline.csv
```

## Referencia rápida

| Dato | Valor |
|------|-------|
| Fichero | `C:\Windows\System32\sru\SRUDB.dat` (base de datos ESE) |
| Disponible desde | Windows 8 |
| Granularidad | Aproximadamente una hora por registro |
| Timestamp | Hora de escritura del registro, UTC (línea temporal: fin y duración) |
| Prueba ejecución | Sí, en el periodo; no el arranque exacto |
| Usuario | SID, a través de `SruDbIdMapTable` |
| Red | Bytes enviados y recibidos; sin destino |
| `artifact` en caarea | `srum:app_resource`, `srum:network_usage`, `srum:app_timeline` |
