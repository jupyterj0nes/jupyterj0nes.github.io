---
layout: post
title: "AD DFIR Lab, Part 2. The Seven Kingdoms: Deploying Windows VMs with Unattended Install"
date: 2026-04-12 12:00:00 +0100
category: laboratorio
redirect_from:
  - /es/cases/ad-dfir-lab-part2-windows-vms/
lang: es
ref: case-ad-dfir-lab-part2
tags: [dfir, proxmox, windows, autounattend, virtio, lab]
description: "Creamos las 9 máquinas virtuales del laboratorio AD sobre Proxmox: 6 Windows con instalación desatendida via autounattend.xml, Ubuntu con cloud-init y Kali con preseed inyectado en el initrd."
comments: true
---

*Esta es la Part 2 de la serie [AD DFIR Lab]({% post_url es/2026-04-12-ad-dfir-lab-intro %}). Creamos todas las VMs del laboratorio con instalación desatendida.*

## Qué hay que instalar

Son 9 máquinas virtuales:
- 6 Windows (3x Server 2019, 2x Server 2016, 1x Windows 10)
- 1 Ubuntu 22.04
- 1 Kali Linux
- 1 pfSense (queda para la Part 3)

A mano por VNC serían horas de clicks, así que la idea es que se instalen solas.

## Creación de VMs con `qm`

Cada VM se crea con `qm create`, que define su hardware virtual. Para una Windows el comando es este:

```bash
qm create 101 \
    --name DC01-kingslanding \
    --ostype win10 \
    --machine q35 \
    --cpu host \
    --cores 2 \
    --memory 4096 \
    --scsihw virtio-scsi-single \
    --scsi0 local-zfs:50,iothread=1,discard=on,ssd=1 \
    --ide2 local:iso/windows-server-2019.iso,media=cdrom \
    --ide0 local:iso/virtio-win.iso,media=cdrom \
    --ide3 local:iso/autounattend-2019.iso,media=cdrom \
    --net0 virtio,bridge=vmbr0,tag=10 \
    --boot order=ide2\;scsi0 \
    --agent enabled=1
```

Qué hace cada opción:

| Opción | Para qué |
|--------|----------|
| `virtio-scsi-single` con `iothread=1` | Máximo rendimiento de disco, un thread de I/O por disco |
| `discard=on,ssd=1` | TRIM, para que ZFS recupere el espacio no usado |
| 3 CD-ROMs | La ISO de Windows en `ide2`, los drivers VirtIO en `ide0` y el autounattend en `ide3` |
| `tag=10` | VLAN 10 (red corporativa) |
| `agent enabled=1` | Habilita la comunicación con el QEMU guest agent |

### La tabla completa de VMs

| VMID | Nombre | OS | RAM | Disco | VLAN |
|------|--------|----|-----|-------|------|
| 100 | pfsense | FreeBSD | 1 GB | 8 GB | 10+20 |
| 101 | DC01-kingslanding | Win 2019 | 4 GB | 50 GB | 10 |
| 102 | DC02-winterfell | Win 2019 | 4 GB | 50 GB | 10 |
| 103 | SRV02-castelblack | Win 2019 | 4 GB | 50 GB | 10 |
| 104 | DC03-meereen | Win 2016 | 4 GB | 50 GB | 10 |
| 105 | SRV03-braavos | Win 2016 | 4 GB | 50 GB | 10 |
| 106 | WS01-highgarden | Win 10 | 4 GB | 50 GB | 10 |
| 107 | LNX01-oldtown | Ubuntu 22.04 | 2 GB | 20 GB | 10 |
| 108 | KALI-nightking | Kali Linux | 4 GB | 30 GB | 20 |

En total son 35 GB de RAM y unos 358 GB de disco en ZFS con thin provisioning.

## Windows: autounattend.xml

Al arrancar, Windows Setup busca un archivo `autounattend.xml` en las unidades de CD-ROM. Si lo encuentra, hace la instalación sin preguntar nada.

### Los drivers VirtIO

Windows no trae drivers VirtIO de serie, y sin ellos el instalador no ve el disco SCSI virtual. Se cargan desde la ISO de VirtIO en la fase `windowsPE`:

```xml
<component name="Microsoft-Windows-PnpCustomizationsWinPE" ...>
  <DriverPaths>
    <PathAndCredentials wcm:action="add" wcm:keyValue="1">
      <Path>D:\vioscsi\2k19\amd64</Path>
    </PathAndCredentials>
    <PathAndCredentials wcm:action="add" wcm:keyValue="2">
      <Path>D:\NetKVM\2k19\amd64</Path>
    </PathAndCredentials>
    <PathAndCredentials wcm:action="add" wcm:keyValue="3">
      <Path>D:\viostor\2k19\amd64</Path>
    </PathAndCredentials>
    <!-- Repetir para E: y F: por si la letra cambia -->
  </DriverPaths>
</component>
```

Los paths van repetidos para `D:`, `E:` y `F:` porque la letra de la unidad de CD depende del orden de montaje y cambia de una VM a otra.

### Selección de edición por INDEX

Las ISOs de evaluación de Microsoft traen varias ediciones. Es fácil caer en elegir la edición por nombre, pero el nombre cambia entre versiones y ediciones. Elegirla por INDEX es más fiable:

```xml
<InstallFrom>
  <MetaData wcm:action="add">
    <Key>/IMAGE/INDEX</Key>
    <Value>2</Value>  <!-- Standard con Desktop Experience -->
  </MetaData>
</InstallFrom>
```

Qué índice corresponde a cada edición lo dice `wiminfo`, desde Linux:

```bash
apt-get install -y wimtools
mount -o loop windows-server-2019.iso /mnt/iso
wiminfo /mnt/iso/sources/install.wim
```

```
Index 1: Windows Server 2019 SERVERSTANDARDCORE (Server Core)
Index 2: Windows Server 2019 SERVERSTANDARD (Desktop Experience) ← este
Index 3: Windows Server 2019 SERVERDATACENTERCORE
Index 4: Windows Server 2019 SERVERDATACENTER
```

### Sin product key

Las ISOs de evaluación no necesitan clave de producto. Si pones una clave KMS retail, el instalador responde "No images are available". Basta con no incluir el bloque `ProductKey`:

```xml
<UserData>
  <AcceptEula>true</AcceptEula>
  <!-- Sin ProductKey para evaluación -->
</UserData>
```

### Post-instalación automática

Lo que hay que configurar después de instalar va en `FirstLogonCommands`. Aquí solo aparecen tres de los comandos del fichero, y por eso los valores de `Order` (2, 4, 7) no son consecutivos:

```xml
<FirstLogonCommands>
  <!-- 1. Deshabilitar firewall permanentemente -->
  <SynchronousCommand wcm:action="add">
    <Order>2</Order>
    <CommandLine>powershell -Command "Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False"</CommandLine>
  </SynchronousCommand>
  <!-- 2. Habilitar WinRM para administración remota -->
  <SynchronousCommand wcm:action="add">
    <Order>4</Order>
    <CommandLine>powershell -Command "Enable-PSRemoting -Force -SkipNetworkProfileCheck"</CommandLine>
  </SynchronousCommand>
  <!-- 3. Instalar QEMU Guest Agent desde la ISO VirtIO -->
  <SynchronousCommand wcm:action="add">
    <Order>7</Order>
    <CommandLine>powershell -Command "$d = (Get-Volume | Where-Object {$_.FileSystemLabel -eq 'virtio-win'}).DriveLetter; if ($d) { Start-Process msiexec.exe -Wait -ArgumentList \"/i ${d}:\guest-agent\qemu-ga-x86_64.msi /qn\" }"</CommandLine>
  </SynchronousCommand>
</FirstLogonCommands>
```

El guest agent es lo que deja a Proxmox hablar con la VM: ejecutar comandos, leer sus IPs o apagarla de forma limpia.

A los pocos minutos el instalador arranca y empieza a copiar archivos él solo:

![Windows Server 2019 installing files](/assets/img/posts/ad-dfir-lab/win-installing-files.png){:loading="lazy"}

Unos 15 minutos después la VM está en el escritorio, con Server Manager abierto y el firewall deshabilitado:

![Windows Server 2019 desktop ready](/assets/img/posts/ad-dfir-lab/win-server-manager.png){:loading="lazy"}

### El autounattend dentro de una ISO

Para que el `autounattend.xml` llegue a la VM como CD-ROM, se mete en una ISO mínima:

```bash
apt-get install -y genisoimage
TMPDIR=$(mktemp -d)
cp autounattend-2019.xml ${TMPDIR}/autounattend.xml
genisoimage -o autounattend-2019.iso -J -r ${TMPDIR}/
```

Esa ISO de pocos KB se monta como `ide3` y Windows Setup la encuentra sin más.

## Ubuntu: cloud image y cloud-init

En Ubuntu, automatizar la ISO del servidor con autoinstall es frágil, porque hay prompts de confirmación que rompen la automatización. Sale más limpio usar la **cloud image** con el **cloud-init** de Proxmox. Una cloud image es un disco ya instalado, y cloud-init es el mecanismo que le pone usuario, red y claves SSH en el primer arranque.

Antes de importar el disco, la VM 107 tiene que existir: se crea con `qm create` como las demás, con los valores de la tabla de arriba.

```bash
# Descargar cloud image (700 MB vs 2 GB de la ISO)
wget -O jammy-server-cloudimg-amd64.img \
    "https://cloud-images.ubuntu.com/jammy/current/jammy-server-cloudimg-amd64.img"

# Importar como disco de VM
qm importdisk 107 jammy-server-cloudimg-amd64.img local-zfs
qm set 107 --scsi0 local-zfs:vm-107-disk-0,iothread=1,discard=on,ssd=1
qm resize 107 scsi0 20G

# Configurar cloud-init
qm set 107 --ide2 local-zfs:cloudinit
qm set 107 --ciuser ubuntu --cipassword ubuntu
qm set 107 --sshkeys /root/.ssh/authorized_keys
qm set 107 --ipconfig0 ip=dhcp
qm set 107 --boot order=scsi0
```

La VM arranca en unos 30 segundos con SSH habilitado, sin ISO ni instalador de por medio.

La ISO de servidor de Ubuntu, en cambio, pide confirmar `autoinstall` en un prompt manual aunque tengas el seed configurado:

![Ubuntu autoinstall prompt blocking install](/assets/img/posts/ad-dfir-lab/ubuntu-autoinstall-prompt.png){:loading="lazy"}

Por eso descartamos la ISO y usamos la cloud image.

**Ojo**: la cloud image de Ubuntu es mínima y no incluye `qemu-guest-agent`. El cloud-init de Proxmox tampoco instala paquetes, solo configura usuarios, red y SSH. Después del primer arranque hay que entrar por SSH e instalarlo:

```bash
ssh ubuntu@VM_IP 'sudo apt install -y qemu-guest-agent && sudo systemctl enable --now qemu-guest-agent'
```

## Kali: Preseed inyectado en el initrd

Kali fue la más difícil de automatizar. Un preseed es un fichero con las respuestas a las preguntas del instalador de Debian (y Kali es un Debian), y el initrd es el pequeño sistema que el instalador carga en memoria al arrancar. Hubo cuatro problemas.

El primero es que la ISO oficial usa `simple-cdd`, con profiles que sobreescriben cualquier preseed externo. El segundo, que el preseed tiene que estar disponible antes de que el instalador pregunte el idioma, así que montarlo como CD no basta:

![Kali language prompt blocking install](/assets/img/posts/ad-dfir-lab/kali-language-prompt.png){:loading="lazy"}

El tercero es que los paquetes de `kali-linux-default` hacen preguntas de debconf (macchanger, kismet, wireshark, sslh):

![Kali macchanger debconf prompt](/assets/img/posts/ad-dfir-lab/kali-macchanger-prompt.png){:loading="lazy"}

Y el cuarto, que sin DHCP en la VLAN 20 el instalador falla en la configuración de red:

![Kali network autoconfiguration failed](/assets/img/posts/ad-dfir-lab/kali-network-failed.png){:loading="lazy"}

### Inyectar el preseed en el initrd

`preseed-kali.cfg` es nuestro fichero de respuestas. Las líneas que importan están en la sección siguiente.

```bash
# Extraer la ISO
xorriso -osirrox on -indev kali.iso -extract / /tmp/kali-iso

# Inyectar preseed en el initrd
mkdir /tmp/initrd-work && cd /tmp/initrd-work
gzip -d < /tmp/kali-iso/install.amd/initrd.gz | cpio -id
cp preseed-kali.cfg preseed.cfg
find . | cpio -H newc -o | gzip > /tmp/kali-iso/install.amd/initrd.gz

# Parchear GRUB — eliminar simple-cdd
sed -i 's|preseed/file=/cdrom/simple-cdd/default.preseed simple-cdd/profiles=kali,offline desktop=xfce|auto=true priority=critical preseed/file=/preseed.cfg locale=en_US.UTF-8 keymap=us|g' \
    /tmp/kali-iso/boot/grub/grub.cfg

# Reempaquetar ISO
xorriso -as mkisofs -r -J -joliet-long -l -cache-inodes \
    -isohybrid-mbr /usr/lib/ISOLINUX/isohdpfx.bin \
    -b isolinux/isolinux.bin -c isolinux/boot.cat \
    -no-emul-boot -boot-load-size 4 -boot-info-table \
    -o kali-preseed.iso /tmp/kali-iso
```

### Preseed con IP estática y respuestas de debconf

Como todavía no hay pfSense ni DHCP en la red, Kali lleva IP estática. Además, las preguntas que hacen sus paquetes hay que dejarlas respondidas de antemano:

```
# Red estática (VLAN 20)
d-i netcfg/disable_autoconfig boolean true
d-i netcfg/get_ipaddress string 192.168.20.100
d-i netcfg/get_netmask string 255.255.255.0
d-i netcfg/get_gateway string 192.168.20.1
d-i netcfg/get_nameservers string 8.8.8.8

# Respuestas para paquetes de kali-linux-default
macchanger macchanger/automatically_run boolean false
kismet-capture-common kismet-capture-common/install-setuid boolean true
wireshark-common wireshark-common/install-setuid boolean true
sslh sslh/inetd_or_standalone select standalone
```

### El bucle de instalación

Cuando Kali termina de instalar y reinicia, arranca otra vez desde el CD-ROM y vuelve a ejecutar el instalador, que te pregunta si quieres borrar los LVM existentes. La causa es el boot order de la VM, que pone IDE por delante de SCSI.

Se arregla quitando la ISO y cambiando el boot order después de la primera instalación completa:

```bash
qm set 108 --delete ide2
qm set 108 --boot order=scsi0
qm reboot 108
```

## NAT temporal

Sin pfSense configurado, las VMs no tienen salida a internet. Para que Kali pueda descargar paquetes durante la instalación, el NAT lo hace de momento el propio host Proxmox:

```bash
# Crear interfaces VLAN en Proxmox
ip link add link vmbr0 name vmbr0.10 type vlan id 10
ip addr add 192.168.10.1/24 dev vmbr0.10
ip link set vmbr0.10 up

ip link add link vmbr0 name vmbr0.20 type vlan id 20
ip addr add 192.168.20.1/24 dev vmbr0.20
ip link set vmbr0.20 up

# NAT
echo 1 > /proc/sys/net/ipv4/ip_forward
iptables -t nat -A POSTROUTING -s 192.168.10.0/24 -o vmbr0 -j MASQUERADE
iptables -t nat -A POSTROUTING -s 192.168.20.0/24 -o vmbr0 -j MASQUERADE
```

Ojo: con esto solo, el host todavía no llega a las VMs. Falta añadir las VLANs al self-port del bridge (`bridge vlan add dev vmbr0 vid 10 self`, y lo mismo con `vid 20`). Está explicado más abajo, en "Cuidado con las VLANs y Hetzner"; hazlo en este mismo momento.

Esto es temporal. En la Part 3 el routing y el NAT pasan a pfSense.

## QEMU Guest Agent: el único paso que hay que hacer a mano

El guest agent deja a Proxmox comunicarse con las VMs: leer sus IPs, ejecutar comandos, apagarlas de forma limpia. Sobre el papel es instalar un MSI. En la práctica es la única parte del laboratorio que no se puede automatizar del todo.

### El MSI no basta

El MSI `qemu-ga-x86_64.msi` que viene en la ISO VirtIO solo instala el servicio del guest agent. No instala el driver virtio-serial, que es el canal de comunicación con Proxmox. Sin ese driver el servicio arranca pero no puede hablar con el host, y Proxmox dice `QEMU guest agent is not running` aunque dentro de Windows el servicio esté `Running`.

Lo que parece la salida es instalar `virtio-win-guest-tools.exe`, el instalador all-in-one que trae todos los drivers VirtIO (vioserial, balloon, etc.) además del guest agent. Ahí empieza el problema.

### Lo que probamos para automatizarlo

Probamos todas las formas de instalar el driver en remoto. Ninguna funcionó:

| Intento | Qué pasó |
|---------|----------|
| `pnputil /add-driver vioser.inf /install` | "Invalid INF passed as parameter". Los paths con backslashes se rompen al pasar por WinRM |
| Copiar los drivers del CD a disco local (`robocopy`, `xcopy`) | Las sesiones WinRM no leen bien de unidades CD-ROM y la copia devuelve 0 files |
| Descargar `virtio-win-guest-tools.exe` por HTTP y ejecutarlo por WinRM | El instalador devuelve exit 0 y el servicio queda running, pero el driver vioserial no se bindea al hardware |
| Tarea programada como SYSTEM | Mismo resultado: instalación "exitosa" y driver sin cargar |
| Reinstalar el MSI con `ADDLOCAL=ALL` | Tampoco instala el driver vioserial |

En todos los casos PowerShell devuelve lo mismo:
```
Status  FriendlyName
------  ------------
Error   PCI Simple Communications Controller   (VEN_1AF4&DEV_1003)
```

El dispositivo VirtIO Serial se queda en `Status: Error`, sin driver vinculado.

### Instalación manual por VNC

Después de todos esos intentos, la conclusión es que el instalador VirtIO necesita una sesión interactiva para bindear kernel-mode drivers al hardware. No encontramos ningún workaround automático.

![virtio-win-guest-tools installer running interactively](/assets/img/posts/ad-dfir-lab/win-virtio-installer.png){:loading="lazy"}

En cada VM hay que hacer esto:
1. Abrir la consola VNC en el web UI de Proxmox
2. Login como `vagrant`/`vagrant`
3. Abrir PowerShell como administrador
4. Ejecutar: `D:\virtio-win-guest-tools.exe` (la letra puede ser `E:` o `F:`; es la unidad de CD con la etiqueta `virtio-win`)
5. Click en el asistente: Next → Install → Finish
6. `Restart-Computer -Force`

Tras el reinicio, el driver vioserial carga y el guest agent conecta con Proxmox.

Es más o menos 1 minuto por VM, y con 6 VMs Windows salen 6 minutos de trabajo manual. Es el único paso no automatizable del laboratorio. A partir de ahí, todo lo demás se puede hacer por el guest agent.

## Cuidado con las VLANs y Hetzner

Este error casi nos cuesta el servidor. Durante el provisioning pusimos temporalmente las VMs en el bridge sin VLAN tag para que tuvieran DHCP, y las MAC addresses virtuales de las VMs se filtraron a la red física de Hetzner. Lo siguiente fue un email de abuse de Hetzner con amenaza de bloquear el servidor.

**Nunca quites el VLAN tag de las VMs en un servidor dedicado de Hetzner.** Lo que hay que usar en su lugar son interfaces VLAN en el host:

```bash
# Crear interfaces VLAN en Proxmox
ip link add link vmbr0 name vmbr0.10 type vlan id 10
ip addr add 192.168.10.1/24 dev vmbr0.10

# CRÍTICO: añadir VLANs al self-port del bridge
bridge vlan add dev vmbr0 vid 10 self
bridge vlan add dev vmbr0 vid 20 self
```

Sin `bridge vlan add dev vmbr0 vid 10 self`, el host no puede comunicarse con las VMs en VLAN 10 aunque la interfaz `vmbr0.10` exista.

## Las VMs tras la instalación

Tras unos 20 minutos de instalación desatendida:

```
VMID NAME                 STATUS     MEM(MB)    BOOTDISK(GB)
 101 DC01-kingslanding    running    4096       50.00
 102 DC02-winterfell      running    4096       50.00
 103 SRV02-castelblack    running    4096       50.00
 104 DC03-meereen         running    4096       50.00
 105 SRV03-braavos        running    4096       50.00
 106 WS01-highgarden      running    4096       50.00
 107 LNX01-oldtown        running    2048       20.00
 108 KALI-nightking       running    4096       30.00
```

Son 8 máquinas virtuales instaladas sin responder a un solo prompt del instalador. Lo único manual son los 6 minutos, más o menos, del guest agent en Windows. Cada una queda así:
- Windows: con guest agent (tras ese paso manual), WinRM, RDP, firewall deshabilitado, usuario `vagrant/vagrant`
- Ubuntu: con SSH, cloud-init, usuario `ubuntu/ubuntu`
- Kali: con `kali-linux-default`, SSH, usuario `kali/kali`

El código está en [`04-create-vms.sh`](https://github.com/jupyterj0nes/ad-dfir-lab/blob/master/scripts/04-create-vms.sh) y [`autounattend/`](https://github.com/jupyterj0nes/ad-dfir-lab/tree/master/autounattend).

## Configuración post-instalación por guest agent

Con el guest agent instalado en las 8 VMs (las 6 Windows, Ubuntu y Kali), el resto de la configuración es trivial. No hace falta WinRM ni SSH a mano: `qm guest exec` desde Proxmox nos resultó más fiable que las otras dos vías.

```bash
# Asignar IP estática + hostname a DC01 desde Proxmox
qm guest exec 101 -- powershell -Command '
    $a = Get-NetAdapter | Where { $_.Status -eq "Up" } | Select -First 1
    New-NetIPAddress -InterfaceIndex $a.ifIndex `
        -IPAddress 192.168.10.10 -PrefixLength 24 `
        -DefaultGateway 192.168.10.1
    Set-DnsClientServerAddress -InterfaceIndex $a.ifIndex `
        -ServerAddresses 192.168.10.10
    Rename-Computer -NewName kingslanding -Force
'
```

Comprobación desde dentro de la VM, por VNC:

![Windows ipconfig showing the assigned IP](/assets/img/posts/ad-dfir-lab/win-ipconfig.png){:loading="lazy"}

Una vez aplicada la configuración a las 6 VMs Windows, se reinician también por guest exec:

```bash
qm guest exec 101 -- cmd /c "shutdown /r /t 5 /f"
```

Queda limpiar: quitar las ISOs de instalación y fijar el boot order.

```bash
for VMID in 101 102 103 104 105 106; do
    qm set $VMID --delete ide2  # Windows ISO
    qm set $VMID --delete ide0  # VirtIO ISO
    qm set $VMID --delete ide3  # autounattend ISO
    qm set $VMID --boot order=scsi0
done
```

## Estado final

Tras la configuración post-instalación, el laboratorio queda así:

| VMID | Hostname | IP | Rol |
|------|----------|-----|-----|
| 101 | kingslanding | 192.168.10.10 | Root DC, sevenkingdoms.local |
| 102 | winterfell | 192.168.10.11 | Child DC, north.sevenkingdoms.local |
| 103 | castelblack | 192.168.10.12 | IIS + MSSQL + shares |
| 104 | meereen | 192.168.10.13 | Root DC, essos.local |
| 105 | braavos | 192.168.10.14 | Cross-forest server |
| 106 | highgarden | 192.168.10.20 | Workstation Win10 |
| 107 | oldtown | DHCP | Ubuntu (Linux client) |
| 108 | nightking | 192.168.20.100 | Kali (atacante) |

Son 8 máquinas configuradas, con hostnames de Game of Thrones, IPs estáticas en la VLAN 10 (corporativa) y Kali aislado en la VLAN 20.

Lo siguiente es configurar pfSense como router entre las dos VLANs y, después, desplegar Active Directory con GOAD.

---

*Siguiente: [Part 3: Beyond the Wall: pfSense, VLANs and Network Segmentation]({% post_url es/2026-04-12-ad-dfir-lab-part3-pfsense %})*

*Anterior: [Part 1: From Bare Metal to Proxmox]({% post_url es/2026-04-12-ad-dfir-lab-part1-proxmox %})*
