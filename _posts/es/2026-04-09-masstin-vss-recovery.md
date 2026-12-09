---
layout: post
title: "Análisis de imágenes forenses: auto-detección cross-OS y recuperación VSS con Masstin"
date: 2026-04-09 01:00:00 +0100
category: tools
section: masstin-read
order: 20
lang: es
ref: tool-masstin-vss-recovery
tags: [masstin, vss, shadow-copy, forensics, dfir, evtx, herramientas]
description: "El comando parse de masstin auto-detecta el SO por partición (NTFS/ext4), extrae EVTX+UAL+VSS de Windows y logs de Linux desde imágenes forenses, y fusiona todo en una única timeline."
comments: true
image: /assets/images/social/masstin.png
---

## Qué hace masstin con una imagen forense

En un incidente de ransomware te llega una carpeta llena de imágenes forenses: controladores de dominio Windows, servidores web Linux, servidores de ficheros, todo mezclado. Lo habitual sería identificar el sistema operativo de cada una, montarla, pasarle unas herramientas si es Windows y otras si es Linux, y juntar luego los resultados a mano.

El comando `parse` de masstin hace todo eso en un solo paso. Detecta el sistema operativo de cada partición de cada imagen y le aplica el parser que le corresponde:

- En una partición NTFS extrae EVTX y UAL del volumen activo, recupera los logs borrados de los snapshots VSS y deduplica.
- En una partición ext4 extrae auth.log, secure, messages, audit.log, wtmp, btmp, lastlog y los logs binarios de systemd-journald (`/var/log/journal/<machine-id>/*.journal[~]`, que hacen falta en hosts con SSSD y Active Directory), e infiere el hostname y el año.

Todos los resultados acaban fusionados en un único CSV cronológico, con los logons RDP de Windows al lado de las sesiones SSH de Linux.

Dos términos antes de seguir:

- **Snapshot VSS** (Volume Shadow Copy): una copia que Windows guarda del estado de un volumen en un momento dado, para puntos de restauración y copias de seguridad. Lo que se borró después de hacerse el snapshot sigue dentro de él. Por eso de ahí se recuperan logs que el atacante borró.
- **Volumen activo** (*live*): el disco tal como estaba cuando se hizo la imagen, sin mirar los snapshots.

```bash
# Una imagen — SO auto-detectado
masstin -a parse -f HRServer_Disk0.e01 -o timeline.csv

# Imágenes mixtas Windows + Linux — una sola timeline fusionada
masstin -a parse -f DC01.e01 -f ubuntu-web.vmdk -o incident.csv

# Apunta a carpeta de evidencia — encuentra todas las imágenes, cualquier SO
masstin -a parse -d /evidence/all_machines/ -o full_timeline.csv
```

Para cada imagen, masstin:

1. Abre la imagen forense (E01, dd/raw, VMDK o VHD/VHDX).
2. Encuentra todas las particiones por su cuenta (GPT y MBR).
3. Identifica el sistema operativo de cada partición (firma NTFS o superbloque ext4).
4. Extrae de NTFS los artefactos de Windows: EVTX y UAL del volumen activo.
5. Recupera los logs borrados de los snapshots VSS con [vshadow-rs](/es/tools/vshadow-rs/).
6. Extrae de ext4 los logs de Linux: auth.log, wtmp, audit.log, etc.
7. Parsea cada fuente con su parser nativo.
8. Fusiona y deduplica todo en una única timeline.

![Salida de masstin sobre una imagen forense](/assets/images/masstin_cli_parse_image.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

## Ejemplo: una imagen de 50 GB con los logs borrados

Este es el resultado de procesar una imagen E01 de 50 GB de un Windows Server en el que el atacante había borrado los logs de eventos. La tabla cuenta dos cosas distintas: las filas «EVTX» y «Total» cuentan ficheros de log, y las filas «Eventos» cuentan los registros que había dentro de esos ficheros.

| Métrica | Resultado |
|---------|-----------|
| Tamaño de imagen | 50.00 GB |
| Partición NTFS | 1 (offset 0x1F500000) |
| Snapshots VSS | 1 (creado 2018-08-07, 149.9 MB delta) |
| EVTX del volumen activo | 296 ficheros |
| EVTX del store VSS | 128 ficheros |
| Total | 424 EVTX |
| Eventos del live | 6,947 |
| Eventos recuperados del VSS | 34,586 |
| Total eventos únicos | 41,533 |
| Duplicados eliminados | 1,406 |
| Tiempo de procesamiento | ~5 segundos |

El snapshot VSS contenía 34,586 eventos que ya no estaban en el volumen activo, entre ellos los del Security.evtx con el historial completo de autenticación que el atacante había borrado.

## Trazabilidad del origen

Cada evento del CSV de salida lleva un `log_filename` descriptivo que dice exactamente de dónde viene, tanto en fuentes Windows como en Linux:

```
HRServer_Disk0.e01:live:Security.evtx                    ← Windows: volumen activo
HRServer_Disk0.e01:vss_0:Security.evtx                   ← Windows: recuperado del snapshot VSS 0
HRServer_Disk0.e01:UAL:Current.mdb                       ← Windows: base de datos UAL
kali-linux.vmdk:partition_0:/var/log/auth.log             ← Linux: auth.log desde ext4
ubuntu-server.e01:partition_0:/var/log/wtmp               ← Linux: registros de login wtmp
```

Con eso el analista distingue de un vistazo la evidencia actual de la recuperada, y ve de qué sistema operativo viene cada fila.

## Varias imágenes con sistemas operativos mezclados

En incidentes grandes puedes darle a masstin cualquier combinación de imágenes forenses de Windows y de Linux:

```bash
masstin -a parse \
  -f DC01.e01 \
  -f SRV-FILE.e01 \
  -f linux-web.vmdk \
  -f ubuntu-db.e01 \
  -o full-incident-timeline.csv
```

Cada imagen se procesa por separado: se detectan sus particiones, se identifica el sistema operativo de cada una y se extraen los artefactos que le tocan (EVTX, UAL y VSS en Windows; auth.log y wtmp en Linux). Después todo se fusiona en una única timeline que abarca todas las máquinas y sistemas operativos.

También puedes apuntar a una carpeta de evidencia:

```bash
masstin -a parse -d /evidence/ -o timeline.csv
```

Masstin busca de forma recursiva todas las imágenes E01, VMDK, VHD/VHDX y dd/raw de la carpeta, detecta el sistema operativo de cada una y produce un único CSV.

## Detalle de logons fallidos

Cuando masstin encuentra un logon fallido (Event 4625), la columna `detail` muestra una descripción legible:

| detail | Significado |
|--------|-------------|
| `Wrong password (0xC000006A)` | Contraseña incorrecta |
| `User does not exist (0xC0000064)` | Cuenta no encontrada |
| `Account locked out (0xC0000234)` | Demasiados intentos fallidos |
| `Account disabled (0xC0000072)` | Cuenta deshabilitada |
| `Expired password (0xC0000071)` | Contraseña expirada |

## Detección de BitLocker

Masstin detecta las particiones cifradas con BitLocker leyendo la firma del Volume Boot Record. BitLocker reemplaza la firma estándar `NTFS    ` en el offset 3 del VBR por `-FVE-FS-`. Cuando encuentra una, masstin:

- Muestra un aviso en amarillo con el offset exacto de la partición.
- Salta la partición cifrada, porque los artefactos no se pueden leer sin la clave de recuperación.
- Incluye el recuento de BitLocker en el resumen de particiones (por ejemplo `Partitions: 1 NTFS, 1 BitLocker`).
- Si todas las particiones están cifradas, muestra un error claro: `All NTFS partitions are BitLocker-encrypted — recovery key required`

Así se evita la situación confusa en la que se extraen miles de EVTX con tamaños correctos pero con cero eventos: el analista sabe enseguida por qué.

## Soporte de formatos VMDK

Sección de referencia. Un VMDK es el disco de una máquina virtual de VMware, y hay varias formas de guardarlo. No tienes que saber cuál es la tuya: a masstin le das el `.vmdk` y lo reconoce. Vuelve aquí solo si una imagen no se abre.

El parser VMDK propio de masstin maneja todos los formatos que suelen aparecer en evidencia forense:

| Formato | Origen | Funcionamiento |
|---------|--------|----------------|
| Monolithic sparse | VMware Workstation por defecto | Un solo `.vmdk` con tablas de grains sparse |
| Split sparse | VMware Workstation (dividido) | Descriptor `.vmdk` + extensiones `-s001.vmdk`, `-s002.vmdk`, que masstin ensambla solo |
| Flat (monolítico) | VMware ESXi / vSphere | Descriptor `.vmdk` + fichero de datos `-flat.vmdk` |
| streamOptimized | Exportaciones OVA, plantillas cloud, backups vSphere | Grains comprimidos con zlib, que se descomprimen al vuelo con caché de grains |

Si falta el fichero de datos de un VMDK flat (por ejemplo `server-flat.vmdk`), masstin prueba por su cuenta con la extensión `.filepart` (`server-flat.vmdk.filepart`). Es un caso común cuando una transferencia SFTP se interrumpió durante la recolección de evidencia.

## Soporte LVM2

LVM es la capa con la que muchos Linux reparten el disco en volúmenes lógicos, en lugar de usar las particiones directamente. masstin lo resuelve solo, sin que hagas nada. El detalle, por si lo necesitas:

En imágenes forenses de Linux que usan Logical Volume Management (LVM2), masstin detecta las particiones LVM (GUID de tipo en GPT o tipo MBR `0x8E`), lee los metadatos LVM y extrae los ficheros de log de cada volumen lógico. Con eso quedan cubiertos los servidores Linux de empresa, que suelen usar LVM para gestionar los discos.

## Agrupación de artefactos por imagen

Al procesar varias imágenes, el resumen agrupa los artefactos por nombre de imagen, de modo que se ve exactamente qué imagen produjo eventos de movimiento lateral:

```
[+] Artifacts with lateral movement events (9 of 10 images):
    => Windows Server 2019.vmdk (428 events total)
       - Security.evtx (406)
       - Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx (10)
       - Current.mdb (12)
    => HRServer_Disk0.e01 (42943 events total)
       - Security.evtx (34454)
       - Microsoft-Windows-SMBServer%4Security.evtx (5395)
       ...
    => kali-linux.vmdk (5 events total)
       - wtmp (5)
```

## Cómo funciona

Esta sección es para quien quiera saber qué pasa por dentro. Para usar masstin no hace falta: puedes saltártela.

Masstin lo hace todo dentro de su propio binario, sin herramientas externas, sin montar nada y sin FUSE:

1. Abre la imagen: E01 con el crate `ewf`, VMDK con un parser propio (sparse, split, flat, streamOptimized) y dd/raw con I/O directo.
2. Parsea las tablas GPT y MBR para encontrar todas las particiones, incluidas las LVM2.
3. Comprueba la firma de BitLocker (`-FVE-FS-`) en el offset 3 del VBR. Las particiones cifradas se reportan y se saltan.
4. Identifica el sistema operativo por la firma del boot sector NTFS (`NTFS    `) o por el magic del superbloque ext4 (`0xEF53`). Cada partición se clasifica por separado.
5. De las particiones NTFS (Windows) extrae:
   - EVTX de `Windows\System32\winevt\Logs\`
   - Bases de datos UAL de `Windows\System32\LogFiles\Sum\`
   - XML de Scheduled Tasks de `Windows\System32\Tasks\`
   - NTUSER.DAT de cada perfil de usuario, para [MountPoints2](/es/artifacts/mountpoints2-lateral-movement/)
   - Detección VSS en offset `0x1E00`, mapeo de block descriptors, reconstrucción de snapshot vía [vshadow-rs](https://github.com/jupyterj0nes/vshadow-rs)
6. De las particiones ext4 (Linux) extrae:
   - auth.log, secure, messages, audit.log de `/var/log/`
   - wtmp, btmp, utmp, lastlog, hostname
   - Logs binarios de systemd-journald de `/var/log/journal/`
   - Inferencia de año desde `dpkg.log`, hostname desde `/etc/hostname`
7. Parsea cada grupo con su función: los artefactos de Windows van a `parse_events` y los de Linux a `parse_linux`.
8. Fusiona las dos timelines en orden cronológico y elimina los duplicados.

Funciona en Windows, Linux y macOS, como un binario único y sin dependencias.

---

## Más sobre esto

| Tema | Enlace |
|------|--------|
| Masstin: página principal | [masstin](/es/tools/masstin-lateral-movement-rust/) |
| vshadow-rs: parser VSS | [vshadow-rs](/es/tools/vshadow-rs/) |
| Formato CSV y clasificación de eventos | [Formato CSV](/es/tools/masstin-csv-format/) |
| Artefactos Security.evtx | [Security.evtx](/es/artifacts/security-evtx-lateral-movement/) |
