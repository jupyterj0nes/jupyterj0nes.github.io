---
layout: post
title: "WinRM, WMI y Scheduled Tasks: artefactos ocultos de movimiento lateral"
date: 2026-04-10 01:00:00 +0100
category: artifacts
section: lateral-windows
order: 40
lang: es
ref: artifact-winrm-wmi-schtasks
tags: [masstin, winrm, wmi, scheduled-tasks, lateral-movement, dfir, evtx, artefactos]
description: "Cómo masstin extrae evidencia de movimiento lateral de WinRM, WMI-Activity y Scheduled Tasks, fuentes que el análisis EVTX tradicional suele ignorar."
comments: true
---

## Qué hay fuera de Security.evtx

La mayor parte de la detección de movimiento lateral se centra en Security.evtx: Event IDs 4624, 4625, 5140 y compañía. Cuando los atacantes borran logs, deshabilitan la auditoría o usan técnicas que esquivan los eventos estándar de autenticación, hay tres fuentes de artefactos que pueden cubrir los huecos:

| Fuente | Qué recoge |
|--------|------------|
| WinRM/Operational | Sesiones de PowerShell Remoting |
| WMI-Activity/Operational | Ejecución remota de comandos WMI |
| Scheduled Tasks XML | Tareas registradas desde una máquina remota |

Masstin parsea las tres desde imágenes forenses, sin configuración extra y sin extraer nada a mano.

En cada sección hay una tabla que dice en qué columna del CSV de masstin acaba cada dato. Masstin escribe una fila por evento: `src_computer` y `src_ip` son la máquina de origen, `dst_computer` la de destino y `detail` un texto con el contexto. El resto de columnas está en [el formato CSV](/es/tools/masstin-csv-format/).

## WinRM/Operational: Event ID 6

Cuando un atacante usa PowerShell Remoting (`Enter-PSSession`, `Invoke-Command`), el sistema origen registra el Event ID 6 en `Microsoft-Windows-WinRM/Operational`. Este evento trae el campo `connection` con el hostname o la IP de destino:

```
connection: dc01.domain.local/wsman?PSVersion=5.1.17763.592
```

Masstin saca el host destino de este campo y genera un evento `CONNECT`. La columna `detail` conserva la cadena de conexión completa, como contexto.

Este evento se registra en el origen (la máquina del atacante), no en el destino. Si tienes imágenes de los dos sistemas, el Event 6 de WinRM te da la conexión saliente que otros logs no recogen.

| Campo | Valor |
|-------|-------|
| `dst_computer` | Host destino (sacado de la cadena de conexión del evento) |
| `src_computer` | Sistema origen (la máquina donde se registró el evento) |
| `event_id` | `6` |
| `event_type` | `CONNECT` |
| `detail` | `WinRM: <cadena de conexión completa>` |

Masstin descarta las conexiones a localhost (`localhost`, `127.0.0.1`, `::1`) y las de una máquina consigo misma (hostname destino = hostname origen), también cuando un nombre viene como FQDN y el otro como NetBIOS.

[![Dos conexiones de PowerShell remoto del laboratorio, tal como las escribe masstin: el servidor que las inició está en src_computer y la máquina a la que se conectó, sacada de la cadena de conexión, en dst_computer.](/assets/images/artifacts/tl-winrm.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/artifacts/tl-winrm.webp)

<p class="video-cap">Dos conexiones de PowerShell remoto del laboratorio, tal como las escribe masstin: el servidor que las inició está en src_computer y la máquina a la que se conectó, sacada de la cadena de conexión, en dst_computer.</p>

## WMI-Activity/Operational: Event ID 5858

La ejecución remota de WMI (`wmic /node:host process call create`) genera el Event ID 5858 en el sistema destino. Este evento trae el campo `ClientMachine`, que es el hostname de la máquina que inició la conexión WMI:

| Campo | Valor |
|-------|-------|
| `dst_computer` | Sistema destino (donde se ejecutó WMI) |
| `src_ip` / `src_computer` | `ClientMachine` (origen de la conexión WMI) |
| `target_user_name` | Cuenta de usuario utilizada para la llamada WMI |
| `event_id` | `5858` |
| `event_type` | `CONNECT` |
| `detail` | `WMI: <operación WQL>` (truncada a 100 caracteres) |

Masstin solo genera eventos cuando `ClientMachine` es distinto del nombre `Computer` local. Con eso desaparece la gran mayoría del ruido de WMI (Group Policy local, tareas programadas, etc.). La comparación entre FQDN y nombre corto la hace masstin, y las cuentas de sistema (`SYSTEM`, `LOCAL SERVICE`, `NETWORK SERVICE`) también se descartan.

WMI es una de las técnicas de movimiento lateral más sigilosas. PsExec crea servicios y RDP genera mucho logging; WMI deja rastros mínimos. Con frecuencia el Event 5858 es el único artefacto que queda en el sistema destino.

## Scheduled Tasks: registro remoto

Cuando un atacante programa una tarea en remoto (con `schtasks /CREATE /S target` o herramientas similares), el fichero XML de la tarea en `Windows\System32\Tasks\` registra la máquina origen en el campo `<Author>`:

```xml
<RegistrationInfo>
    <Author>ATTACKER-PC\admin</Author>
    <Date>2024-03-15T14:30:00</Date>
    <URI>\TareaMaliciosa</URI>
</RegistrationInfo>
<Actions>
    <Exec>
        <Command>C:\temp\payload.exe</Command>
    </Exec>
</Actions>
```

El campo Author guarda quién registró la tarea, normalmente como `MÁQUINA\usuario` o `DOMINIO\usuario`. Cuando la parte de la máquina no es la del propio equipo, la tarea pudo registrarse desde otro sitio, y eso es lo que masstin señala.

| Campo | Valor |
|-------|-------|
| `dst_computer` | Nombre de la máquina donde está la tarea (sacado de sus EVTX) |
| `src_computer` | La parte de máquina o dominio del campo Author |
| `target_user_name` | Nombre de usuario del campo Author |
| `event_id` | `SCHTASK` |
| `event_type` | `CONNECT` |
| `detail` | `Task: <nombre> -> <comando>` |
| `log_filename` | `image.e01:tasks:<NombreTarea>` |

El filtro tiene sus límites. Masstin saca el nombre de la máquina de sus propios EVTX y lo compara con el del Author. Solo señala las tareas en las que no coinciden. Es una **pista, no una prueba**: también lo cumple una tarea creada localmente con una cuenta de dominio (el prefijo es el dominio, no la máquina). Una máquina a la que se le cambió el nombre ya no confunde: desde la versión 1.5.0, masstin compara el Author con todos los nombres que la máquina tiene en sus propios logs. Antes de afirmar que una tarea vino de fuera, comprueba que el nombre del Author es de verdad otra máquina de la red.

Las Scheduled Tasks son un mecanismo común de persistencia y de movimiento lateral. Incluso cuando los atacantes eliminan la tarea después de ejecutarla (y limpian los Event IDs 4698/4699, los eventos de Security.evtx que apuntan la creación y el borrado de una tarea), el fichero XML puede seguir en disco, o recuperarse de los snapshots VSS, las copias de un momento anterior del disco que guarda Windows.

## Cómo trata masstin estos artefactos

Los tres tipos de artefactos se extraen cuando `parse` lee una imagen de disco, sin pedirlo aparte:

```bash
masstin -a parse -d /evidence/ -o timeline.csv
```

`/evidence/` es la carpeta donde están las imágenes: masstin la recorre y lee cada imagen de disco que encuentra. Los EVTX de WinRM y WMI se leen igual si están sueltos o dentro de un triage.

Para cada imagen forense:

1. El recorrido del NTFS extrae los ficheros EVTX (también `WinRM/Operational` y `WMI-Activity/Operational`)
2. La extracción de tareas copia recursivamente todos los ficheros de `Windows\System32\Tasks\`
3. El parsing de EVTX aplica los filtros de WinRM Event 6 y WMI Event 5858
4. El parsing de tareas lee cada XML, decodifica UTF-16 si hace falta y comprueba el campo Author
5. La resolución del hostname lee el campo Computer de los propios EVTX de la imagen, para separar bien lo local de lo remoto
6. Todos los eventos se fusionan en la timeline CSV unificada

Los eventos que salen aparecen junto a los eventos estándar de Security.evtx y se pueden cargar directamente en Neo4j o Memgraph para verlos como grafo: la relación `src_computer` → `dst_computer` crea las aristas del grafo de movimiento lateral.

---

## Más sobre esto

| Tema | Enlace |
|------|--------|
| Masstin, página principal | [masstin](/es/tools/masstin-lateral-movement-rust/) |
| Formato CSV y clasificación de eventos | [Formato CSV](/es/tools/masstin-csv-format/) |
| Análisis de imágenes forenses y recuperación VSS | [Imágenes forenses](/es/tools/masstin-vss-recovery/) |
| Artefactos Security.evtx | [Security.evtx](/es/artifacts/security-evtx-lateral-movement/) |
| Eventos SMB en EVTX | [Eventos SMB](/es/artifacts/smb-evtx-events/) |
