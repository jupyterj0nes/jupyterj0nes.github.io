---
layout: post
title: "MountPoints2: Evidencia de movimiento lateral oculta en el registro de Windows"
date: 2026-04-12 01:00:00 +0100
category: artifacts
section: lateral-windows
order: 50
lang: es
ref: artifact-mountpoints2
tags: [masstin, registro, ntuser, mountpoints2, movimiento-lateral, dfir, forense]
description: "La clave de registro MountPoints2 en NTUSER.DAT dice qué usuarios se conectaron a qué shares remotos, incluso después de borrar los logs de eventos. Masstin extrae y parsea estas claves desde imágenes forenses."
comments: true
---

## Qué queda cuando se borran los logs

Un atacante compromete un servidor, se mueve lateralmente por shares SMB y borra los logs de eventos antes de exfiltrar datos. El Security.evtx está vacío y los logs de SMBClient han desaparecido. En el registro de cada usuario, sin embargo, la clave **MountPoints2** ha ido apuntando cada share remoto que se montó, y sobrevive al borrado de logs porque no es un log.

## Qué es MountPoints2

Cada vez que un usuario de Windows se conecta a un share remoto (`\\SERVIDOR\SHARE`), Windows Explorer apunta la conexión en el registro del usuario:

```
HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\MountPoints2
```

`HKCU` es la parte del registro propia de cada usuario. En disco se guarda en un fichero, `Users\<usuario>\NTUSER.DAT`; a cada fichero del registro se le llama *hive*. En un sistema en vivo la clave se ve con `regedit`. En una imagen o un triage hay que abrir ese `NTUSER.DAT` con un visor de hives, como Registry Explorer de Eric Zimmerman.

Cada subclave representa un volumen montado o un share de red. Los shares de red usan `#` en lugar de `\` en el nombre de la clave:

| Subclave | Significa |
|----------|-----------|
| `##DC01#ADMIN$` | `\\DC01\ADMIN$`, el share admin del controlador de dominio |
| `##192.168.1.22#c$` | `\\192.168.1.22\C$`, el share del disco C: por IP |
| `##FILESERVER#Projects` | `\\FILESERVER\Projects`, un share de ficheros |
| `##10.0.0.5#IPC$` | `\\10.0.0.5\IPC$`, una conexión IPC (frecuente en PsExec) |

## Valor forense

Cada subclave tiene un **LastWriteTime**: la última vez que Windows escribió esa clave. Suele coincidir con la primera vez que el usuario montó ese recurso o con una de las siguientes, pero no se actualiza en cada acceso, así que hay que leerlo como «para esta fecha ya se había conectado», no como «la última vez que entró». Con él y con la ubicación del NTUSER.DAT (`Users\<usuario>\NTUSER.DAT`) salen tres datos:

| Dato | De dónde sale |
|------|---------------|
| Quién: el nombre de usuario | De la ruta del fichero NTUSER.DAT |
| Hacia dónde: el servidor remoto y el nombre del share | De la subclave |
| Cuándo: el timestamp | Del LastWriteTime |

Con eso hay una arista directa en el grafo de movimiento lateral: `usuario@máquina_origen → servidor_remoto`.

### Shares administrativos en MountPoints2

Encontrar shares administrativos (`C$`, `ADMIN$`, `IPC$`) en MountPoints2 es un indicador fuerte de movimiento lateral. Un usuario legítimo rara vez entra en un share administrativo, mientras que PsExec, CrackMapExec y un atacante que se mueve a mano los usan constantemente.

## Cómo extrae masstin MountPoints2

Cuando `parse` lee una imagen de disco, masstin hace esto sin que se lo pidas:

1. Encuentra todos los perfiles de usuario en `Users\*\`, en cada partición NTFS
2. Extrae el NTUSER.DAT de cada perfil (se salta Default, Public y los perfiles del sistema)
3. Parsea el hive del registro con el crate `notatin` (una librería de Rust para leer hives), que le da:
   - Soporte de transaction logs (`.LOG1`, `.LOG2`) para hives sucios o no cerrados. Qué son y por qué importan se explica más abajo, en «Hives sucios y transaction logs»
   - Recuperación de claves borradas, para los hives que el atacante intentó limpiar
4. Navega a MountPoints2 y extrae todas las subclaves `##*` (shares de red)
5. Genera eventos CONNECT con la máquina origen, el servidor destino, el usuario y el timestamp

```bash
# Automático — MountPoints2 se extrae junto con EVTX, UAL, VSS y Tasks
masstin -a parse -f servidor.e01 -o timeline.csv
```

En el resumen sale así:
```
  Extracted: 424 EVTX + 5 UAL + 10 Tasks + 3 NTUSER.DAT
  => 2 MountPoints2 remote share events found
```

## Salida CSV

Los eventos MountPoints2 aparecen en la timeline como eventos `CONNECT` con `event_id = MountPoints2`:

| Columna | Valor |
|---------|-------|
| `time_created` | LastWriteTime de la subclave del registro |
| `dst_computer` | Servidor remoto, por nombre o por dirección (ej: `DC01`, `74.118.139.11`) |
| `event_type` | `CONNECT` |
| `event_id` | `MountPoints2` |
| `target_user_name` | Usuario que se conectó (de la ruta del NTUSER.DAT) |
| `src_computer` | Máquina de la que salió el registro: el origen de la conexión |
| `src_ip` | Vacío. El registro no guarda la dirección de la máquina origen |
| `detail` | Ruta UNC completa (ej: `MountPoints2: \\74.118.139.11\M4Projects`) |
| `log_filename` | Fichero origen (ej: `HRServer.e01:live:mpowers_NTUSER.DAT`) |

## Un ejemplo con el DEFCON DFIR CTF 2018

Esto sale al procesar con masstin las imágenes del DEFCON DFIR CTF 2018:

| Cuándo | Destino (`dst_computer`) | Usuario | Origen (`src_computer`) | Detalle |
|---|---|---|---|---|
| 2018-07-12 21:24:27 | 74.118.139.11 | mpowers | DESKTOP-1N4R894 | `\\74.118.139.11\M4Projects` |
| 2018-07-23 16:00:53 | 74.118.139.11 | mpowers | WIN-29U41M70JCO | `\\74.118.139.11\M4Projects` |

El usuario `mpowers` se conectó a `\\74.118.139.11\M4Projects` desde dos máquinas diferentes. Es evidencia de movimiento lateral que no aparece en ningún fichero EVTX: se encontró solo en el registro.

### En nuestro laboratorio

El usuario `ryan.devlead` montó el recurso `SYSVOL` del controlador de dominio, por su dirección, el 16 de noviembre a las 12:08:38 UTC. Copiamos su registro poco después, y esto es lo que masstin saca de él:

[![La fila de MountPoints2 del laboratorio en la timeline de masstin: destino 10.10.0.37, usuario ryan.devlead, origen DEV-DC01 y el recurso SYSVOL](/assets/images/artifacts/tl-mountpoints.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/artifacts/tl-mountpoints.webp)

<p class="video-cap">La fila de MountPoints2 del laboratorio, tal como la enseña el visor de masstin.</p>

La hora coincide al segundo con la del montaje. Hay además un detalle que enlaza con la sección siguiente: cuando se copió el registro, esa clave todavía no estaba en `NTUSER.DAT`, solo en `NTUSER.DAT.LOG1`. Sin aplicar ese log, este acceso no aparece.

## Hives sucios y transaction logs

Las imágenes forenses traen con frecuencia hives de registro sucios, porque el sistema no se apagó limpiamente (algo común en respuesta a incidentes: tirar del cable, adquisición forense en caliente, etc.). Windows no escribe cada cambio del registro directamente en el hive: primero lo apunta en unos ficheros auxiliares que están junto a él, los transaction logs (`.LOG1`, `.LOG2`), y lo pasa al hive después. Un hive sucio es uno al que le quedaron cambios pendientes en esos ficheros. Si se lee sin ellos, faltan los cambios más recientes.

Masstin usa la librería `notatin` (de Stroz Friedberg), que:

- Detecta los hives sucios y les aplica los transaction logs
- Recupera celdas de registro borradas (claves que el atacante intentó eliminar)
- Lee igual los hives limpios y los sucios, sin que tengas que distinguirlos

Si en la imagen forense hay transaction logs junto al NTUSER.DAT, masstin los extrae y los aplica.

## Comparación con otros artefactos de movimiento lateral

| Artefacto | ¿Sobrevive al borrado de logs? | ¿Muestra usuario? | ¿Muestra destino? | ¿Muestra timestamp? |
|-----------|-------------------------------|--------------------|--------------------|---------------------|
| Security.evtx (4624) | No | Sí | Sí | Sí |
| UAL (.mdb) | Sí | Sí | Es el propio servidor; guarda la dirección del origen | Sí |
| MountPoints2 | Sí | Sí | Servidor + Share | Sí |
| Scheduled Tasks XML | Sí | Parcial | Máquina del Author | Sí |
| VSS (EVTX recuperados) | Depende | Sí | Sí | Sí |

Lo particular de MountPoints2 es dónde está: en el perfil del usuario, en la máquina origen, y además da el nombre del recurso (ej: `C$`, `ADMIN$`, `Projects`). Los eventos 5140 de Security.evtx también nombran el recurso, pero se escriben en el servidor y se pierden cuando ese log rota.

---

## Más sobre esto

| Tema | Enlace |
|------|--------|
| Masstin, página principal | [masstin](/es/tools/masstin-lateral-movement-rust/) |
| Imágenes forenses y recuperación VSS | [Imágenes de disco y VSS](/es/tools/masstin-vss-recovery/) |
| Formato CSV y clasificación de eventos | [Formato CSV](/es/tools/masstin-csv-format/) |
| WinRM, WMI y Scheduled Tasks | [WinRM/WMI/Tasks](/es/artifacts/winrm-wmi-schtasks-lateral-movement/) |
| Eventos SMB en EVTX | [Eventos SMB](/es/artifacts/smb-evtx-events/) |
