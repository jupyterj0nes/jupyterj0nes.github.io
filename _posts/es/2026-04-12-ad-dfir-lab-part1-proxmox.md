---
layout: post
title: "AD DFIR Lab, Part 1. From Bare Metal to Proxmox"
date: 2026-04-12 11:00:00 +0100
category: laboratorio
redirect_from:
  - /es/cases/ad-dfir-lab-part1-proxmox/
lang: es
ref: case-ad-dfir-lab-part1
tags: [dfir, proxmox, hetzner, zfs, lab, instalacion]
description: "Desde un servidor dedicado Hetzner en blanco hasta Proxmox VE funcionando con ZFS, bridge VLAN-aware y almacenamiento listo para las VMs, automatizado por SSH."
comments: true
---

*Esta es la Part 1 de la serie [AD DFIR Lab]({% post_url es/2026-04-12-ad-dfir-lab-intro %}). Partimos de un servidor dedicado Hetzner recién contratado y terminamos con Proxmox VE instalado y listo para crear máquinas virtuales.*

## El servidor

El laboratorio corre en un Hetzner AX41-NVMe del [Server Auction](https://www.hetzner.com/sb), que es donde Hetzner alquila servidores de segunda mano:

| Componente | Especificación |
|------------|----------------|
| CPU | AMD Ryzen 5 3600 (6 cores, 12 threads) |
| RAM | 64 GB DDR4 (Non-ECC) |
| Disco | 2x 512 GB NVMe |
| Red | 1 Gbps, 20 TB/mes incluidos |
| Ubicación | Helsinki, Finlandia |
| Coste | 38.40 EUR/mes (IVA incluido) |

Con 64 GB de RAM caben las 9 VMs del laboratorio (35 GB asignados a las VMs y 4 GB para Proxmox y ZFS). Los dos NVMe van en RAID1, para tener redundancia.

## Antes de empezar

Cada fase de abajo ejecuta un script del repo de esta serie, que tiene que estar en `/root/lab` en el servidor. Hay que clonarlo dos veces: una en el rescue system y otra en el sistema recién instalado, después del Paso 2 de este artículo, porque el Paso 2 reinstala el sistema operativo y borra el disco:

```bash
git clone https://github.com/jupyterj0nes/ad-dfir-lab /root/lab
```

Lo que depende de tu servidor (tu bloque de IP público, la NIC de salida, el nombre del pool ZFS, la imagen de rescue) los scripts lo leen de `config/lab.env`, así que no tienes que bucear por el código para adaptarlos. Copia el ejemplo y rellena tus valores; cada `0X-*.sh` los recoge de ahí:

```bash
cp /root/lab/config/lab.env.example /root/lab/config/lab.env
# luego edita config/lab.env: pon SERVER_SUBNET y lo que difiera de los defaults
```

Las IPs que verás abajo (`203.0.113.x`) son de ejemplo; las tuyas serán las reales de tu servidor.

Los scripts están en `/root/lab/scripts` y se lanzan desde esa carpeta con `bash`, por ejemplo `bash 02-configure-proxmox.sh`. El `01` se ejecuta en el rescue system (Paso 2); el `02` y el `03`, en el sistema ya instalado (Pasos 3 y 4).

Los bloques de comandos de cada paso son extractos de lo que hace el script, para que sepas qué pasa por debajo. No tienes que teclearlos a mano, y no son la secuencia completa.

## Paso 1: Rescue System

Cuando Hetzner te entrega el servidor, lo primero es arrancarlo en el **Rescue System**, un Linux mínimo que se carga en RAM y desde el que se instala el sistema operativo en los discos.

Desde el panel de Hetzner Robot:
1. Rescue → Activar Linux 64-bit → Anotar la contraseña root
2. Reset → Hardware Reset

En 2-3 minutos el servidor arranca en rescue y ya se puede entrar por SSH:

```bash
ssh root@203.0.113.229
```

Al conectar, el rescue enseña el hardware:

```
CPU1: AMD Ryzen 5 3600 6-Core Processor (Cores 12)
Memory:  64244 MB (Non-ECC)
Disk /dev/nvme0n1: 512 GB (=> 476 GiB)
Disk /dev/nvme1n1: 512 GB (=> 476 GiB)
```

Son dos discos NVMe vírgenes, sin tabla de particiones.

## Paso 2: Instalar Debian con installimage

Hetzner tiene una herramienta propia, `installimage`, que instala el sistema operativo de forma desatendida. El script [`01-install-proxmox.sh`](https://github.com/jupyterj0nes/ad-dfir-lab/blob/master/scripts/01-install-proxmox.sh) se encarga de prepararla y lanzarla.

### Detección de discos

Primero hay que localizar los dos NVMe. En el rescue system hay además un loop device (un fichero que el sistema presenta como si fuera un disco) que puede colarse en la detección, y por eso el filtro:

```bash
DISKS=($(lsblk -dnpo NAME,TYPE | grep disk | grep -E "nvme|sd" | cut -d" " -f1 | head -2))
# Resultado: /dev/nvme0n1 /dev/nvme1n1
```

### Configuración de installimage

Con los discos localizados, el script genera la configuración para `installimage`:

```
DRIVE1 /dev/nvme0n1
DRIVE2 /dev/nvme1n1
SWRAID 1
SWRAIDLEVEL 1
BOOTLOADER grub
HOSTNAME proxmox-lab
PART /boot ext3 1024M
PART lvm vg0 all

LV vg0 root / ext4 50G
LV vg0 swap swap swap 8G

IMAGE /root/.oldroot/nfs/images/Debian-1213-bookworm-amd64-base.tar.gz
```

Qué hace cada parte de ese fichero:

- Los dos NVMe van en RAID1 por software, así que si falla un disco no pierdes el lab. RAID1 guarda los mismos datos en los dos discos, y "por software" quiere decir que lo gestiona Linux, sin controladora dedicada.
- Encima va LVM, con un volumen de 50 GB para root y 8 GB de swap. LVM es una capa que reparte el disco en volúmenes lógicos que puedes crear y redimensionar sin reparticionar. El swap es espacio en disco que el sistema usa cuando se queda sin RAM.
- El resto del espacio de vg0 queda libre para ZFS, que se crea más adelante.
- La base es Debian 12 Bookworm porque es lo que pide Proxmox 8.

```bash
/root/.oldroot/nfs/install/installimage -a -c /tmp/installimage-config
```

La instalación tarda unos 70 segundos. Después toca reiniciar.

## Paso 3: Instalar Proxmox VE

Tras reiniciar, el servidor arranca en un Debian 12 limpio. El script [`02-configure-proxmox.sh`](https://github.com/jupyterj0nes/ad-dfir-lab/blob/master/scripts/02-configure-proxmox.sh) instala Proxmox y deja configurados la red, el almacenamiento y las herramientas.

### Repositorio y paquetes

El bloque enseña solo los dos pasos principales. Si lo hicieras a mano, entre uno y otro hay que añadir la clave del repositorio de Proxmox y ejecutar `apt-get update`; sin eso, la instalación falla.

```bash
# Añadir repo de Proxmox (community, sin suscripción)
echo "deb [arch=amd64] http://download.proxmox.com/debian/pve bookworm pve-no-subscription" \
    > /etc/apt/sources.list.d/pve.list

# Instalar Proxmox VE
apt-get install -y proxmox-ve postfix open-iscsi chrony
```

La instalación de Proxmox tarda unos 3 minutos. Trae su propio kernel (6.8.12-20-pve), la interfaz web y las herramientas de virtualización.

### Bridge VLAN-aware

Una VLAN divide una red física en varias virtuales aisladas, cada una identificada por un número (tag). Para que las VMs tengan red hace falta un bridge, y Proxmox usa `vmbr0` como principal. Lo configuramos como **VLAN-aware** para que ese único bridge transporte varias VLANs, un segmento por grupo de VMs. La configuración va en `/etc/network/interfaces`, el fichero de red de Debian:

```
auto vmbr0
iface vmbr0 inet static
    address 203.0.113.229/26
    gateway 203.0.113.193
    bridge-ports enp35s0
    bridge-stp off
    bridge-fd 0
    bridge-vlan-aware yes
    bridge-vids 2-4094
```

Con `bridge-vlan-aware yes`, cada VM puede llevar su propio tag VLAN. Las VMs del dominio irán en la VLAN 10 y Kali en la VLAN 20.

### ZFS para almacenamiento de VMs

ZFS es a la vez sistema de ficheros y gestor de volúmenes. Guarda los discos de las VMs y, como trabaja en copy-on-write, puede congelar o revertir su estado exacto al instante. De ahí salen los snapshots instantáneos, la compresión y el poder devolver todo el laboratorio a un estado limpio en segundos. El pool se crea sobre el espacio que quedó libre en LVM:

```bash
# Crear volumen lógico con el 90% del espacio libre
lvcreate -l 90%FREE -n zfsdata vg0

# Crear pool ZFS con compresión
zpool create -f vmstore /dev/vg0/zfsdata
zfs set compression=lz4 vmstore

# Crear datasets
zfs create -p vmstore/images
zfs create -p vmstore/templates
```

Después el pool se registra en Proxmox:

```bash
pvesm add zfspool local-zfs -pool vmstore/images -content images,rootdir
```

### Herramientas adicionales

```bash
apt-get install -y vim htop tmux wget curl git unzip \
    wireguard-tools qemu-guest-agent libguestfs-tools \
    python3 python3-pip python3-venv jq
```

Tras un último reinicio, ya con el kernel de Proxmox, el servidor queda así:

```
pve-manager/8.4.18 (running kernel: 6.8.12-20-pve)

Storage:
  local        dir       51 GB (ISOs, snippets)
  local-zfs    zfspool  364 GB (VM disks)
```

## Paso 4: Descargar las ISOs

El script [`03-download-isos.sh`](https://github.com/jupyterj0nes/ad-dfir-lab/blob/master/scripts/03-download-isos.sh) descarga las ISOs que hacen falta. Las de Linux se bajan directamente. Para las de Windows descubrimos que existen URLs directas del CDN de Microsoft que funcionan con `wget`:

| ISO | Tamaño | Descarga |
|-----|--------|----------|
| Windows Server 2019 Eval | 5.0 GB | CDN directo de Microsoft |
| Windows Server 2016 Eval | 6.5 GB | CDN directo de Microsoft |
| Windows 10 Enterprise Eval | 4.5 GB | CDN directo de Microsoft |
| Kali Linux 2026.1 | 4.5 GB | cdimage.kali.org |
| Ubuntu 22.04 Server | 2.0 GB | releases.ubuntu.com |
| pfSense CE | 835 MB | atxfiles.netgate.com |
| VirtIO drivers | 754 MB | fedorapeople.org |

```bash
# Las ISOs de Windows se descargan con user-agent de navegador
wget --user-agent="Mozilla/5.0" -O windows-server-2019.iso \
    "https://software-download.microsoft.com/download/pr/17763.737.190906-2324.rs5_release_svc_refresh_SERVER_EVAL_x64FRE_en-us_1.iso"
```

En total son 24 GB de ISOs, que con el ancho de banda de Hetzner se descargan en unos 10 minutos.

## Scripts resumibles

Todos los scripts usan un sistema de checkpoints ([`lib-state.sh`](https://github.com/jupyterj0nes/ad-dfir-lab/blob/master/scripts/lib-state.sh)). Si algo falla, el script se reanuda desde el último paso completado, al volver a ejecutarlo se salta los pasos que ya están hechos, y se puede inspeccionar el estado de cada fase:

```bash
$ bash 02-configure-proxmox.sh

=== 02-configure-proxmox ===

  [SKIP] Setting hostname to proxmox-lab (already done)
  [SKIP] Adding Proxmox VE repository (already done)
  [SKIP] Installing Proxmox VE (already done)
  [10]   Creating ZFS pool for VM storage...
  [OK]   Creating ZFS pool for VM storage (0s)
  ...
```

Si se cae la conexión SSH o hay un error temporal, vuelves a ejecutar el script y sigue donde lo dejó.

## Cómo queda el servidor

Al terminar esta fase el servidor tiene:

- Proxmox VE 8.4 corriendo en Debian 12
- ZFS con 364 GB disponibles para VMs (compresión lz4)
- El bridge vmbr0 VLAN-aware, preparado para separar redes
- 7 ISOs descargadas para crear las VMs
- La interfaz web en `https://IP:8006`
- Todo lo anterior hecho por 3 scripts resumibles

Desde el servidor en blanco son unos 20 minutos.

---

*Siguiente: [Part 2: The Seven Kingdoms: Deploying Windows VMs with Unattended Install]({% post_url es/2026-04-12-ad-dfir-lab-part2-windows-vms %})*

*Anterior: [Introducción: The Iron Throne of DFIR]({% post_url es/2026-04-12-ad-dfir-lab-intro %})*
