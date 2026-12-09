---
layout: post
title: "AD DFIR Lab, Part 3. Beyond the Wall: pfSense, VLANs y segmentación de red"
date: 2026-04-12 15:00:00 +0100
category: laboratorio
redirect_from:
  - /es/cases/ad-dfir-lab-part3-pfsense/
lang: es
ref: case-ad-dfir-lab-part3
tags: [dfir, pfsense, vlan, network, lab, proxmox]
description: "Desplegamos pfSense como router/firewall entre la red corporativa (VLAN 10) y la red de ataque (VLAN 20). Kali tiene que pivotar a través de pfSense para llegar al dominio, como haría un atacante."
comments: true
---

*Esta es la Part 3 de la serie [AD DFIR Lab]({% post_url es/2026-04-12-ad-dfir-lab-intro %}). Configuramos pfSense para separar la red de ataque de la red corporativa y obligar a Kali a pivotar como un atacante externo.*

## Por qué pfSense

En la [Part 2]({% post_url es/2026-04-12-ad-dfir-lab-part2-windows-vms %}) creamos las VMs separadas en dos VLANs:
- VLAN 10 (192.168.10.0/24): la red corporativa, con todos los DCs, servers y workstations
- VLAN 20 (192.168.20.0/24): la red aislada donde está Kali

Las VLANs por sí solas no sirven de mucho. Hace falta un router que decida qué tráfico pasa de una a otra, y ese papel lo hace pfSense.

Se podría hacer con `iptables` en el propio Proxmox. Elegimos pfSense porque en una red corporativa hay un firewall dedicado entre segmentos, y reproducirlo en el lab da artefactos forenses más representativos. Además pfSense logea cada conexión bloqueada o permitida, igual que un firewall enterprise, y su web UI permite montar escenarios de pivoting controlados sin tocar `iptables`.

## Por qué la instalación de pfSense es manual

Las Windows tienen autounattend, Ubuntu tiene cloud-init y Kali el preseed en el initrd. pfSense no tiene un mecanismo de instalación desatendida fiable. Hay proyectos como `mfsBSD` que permiten cierta automatización, pero para una instalación que se hace una sola vez dan más trabajo que hacerla a mano.

La instalación dura unos 5 minutos por VNC. Va completa a continuación.

## Instalación paso a paso

Antes de empezar, la VM 100 tiene que existir. Se crea con `qm create` como las de la Part 2 (1 GB de RAM y 8 GB de disco, según la tabla de allí), con la ISO de pfSense en `ide2` y dos tarjetas de red: `--net0` con `tag=10` y `--net1` con `tag=20`.

### 1. Aceptar copyright

La VM arranca desde la ISO de pfSense (`pfSense-CE-2.7.2-RELEASE-amd64.iso`):

![pfSense installer copyright notice](/assets/img/posts/ad-dfir-lab/pfsense-01-installer.png){:loading="lazy"}

Enter para Accept.

### 2. Particionado ZFS

El menú de instalación se pasa pantalla a pantalla:

1. Install
2. Keymap: dejar el de por defecto
3. Particionado: Auto (ZFS)
4. Install
5. Tipo de pool: Stripe (un solo disco, sin redundancia)
6. Seleccionar disco:

![pfSense ZFS disk selection](/assets/img/posts/ad-dfir-lab/pfsense-02-zfs-disk.png){:loading="lazy"}

Espacio para marcar `da0`, Tab a OK, Enter.

### 3. Confirmar borrado

![pfSense confirm wipe disk](/assets/img/posts/ad-dfir-lab/pfsense-03-confirm-wipe.png){:loading="lazy"}

Aquí se responde YES. El disco está vacío, así que no hay nada que perder.

### 4. Quitar la ISO antes del primer boot

**Ojo**: cuando pfSense termina de instalar y reinicia, vuelve a arrancar desde la ISO. Hay que quitarla desde Proxmox:

```bash
qm stop 100 --timeout 5
qm set 100 --delete ide2
qm set 100 --boot order=scsi0
qm start 100
```

Si no, pfSense te pide reinstalar en cada boot. Es el mismo problema que tuvimos con Kali en la Part 2.

### 5. Configuración inicial de interfaces

Los nombres van al revés de lo que esperarías. Aquí la WAN de pfSense es la red corporativa (VLAN 10) y la LAN es la red de ataque (VLAN 20). Es así porque pfSense deja salir de LAN a WAN y bloquea lo contrario, y lo que queremos es que Kali (LAN) pueda iniciar conexiones hacia el dominio (WAN) y no al revés.

En el primer boot del sistema ya instalado, pfSense pregunta por la configuración de interfaces:

![pfSense VLAN setup prompt](/assets/img/posts/ad-dfir-lab/pfsense-04-vlan-prompt.png){:loading="lazy"}

- "Should VLANs be set up now?" → "n" (no, las VLANs ya las maneja Proxmox a nivel de bridge)
- "Enter the WAN interface name" → "vtnet0" (es nuestro `--net0` con `tag=10`)

![pfSense WAN interface assignment](/assets/img/posts/ad-dfir-lab/pfsense-05-wan-interface.png){:loading="lazy"}

- "Enter the LAN interface name" → "vtnet1" (nuestro `--net1` con `tag=20`)
- Confirmar → "y"

### 6. El menú de consola

Con eso aparece el menú principal de pfSense:

![pfSense console menu](/assets/img/posts/ad-dfir-lab/pfsense-06-console-menu.png){:loading="lazy"}

Por defecto pfSense ha cogido DHCP en WAN (`192.168.10.50`, del dnsmasq temporal de Proxmox) y la LAN está en `192.168.1.1`. Hay que cambiar las dos a las IPs del lab.

### 7. Configurar IP estática WAN

Opción 2 (Set interface IP) → 1 (WAN) → "n" (no DHCP):

![pfSense set IP](/assets/img/posts/ad-dfir-lab/pfsense-07-set-ip.png){:loading="lazy"}

- IP: `192.168.10.2`
- Subnet: `24`
- Gateway: `192.168.10.1` (el host Proxmox, que hace NAT a internet)
- Default gateway: `y`
- IPv6: `n`
- DHCP server on WAN: `n` (las VMs Windows tienen IPs estáticas)

![pfSense WAN config result](/assets/img/posts/ad-dfir-lab/pfsense-08-wan-config.png){:loading="lazy"}

### 8. Configurar IP estática LAN

Antes de este paso, quita la IP `192.168.20.1` del host Proxmox, que la tenía desde la Part 2. Es el bloque `ip addr del` de la sección "Reconfigurar Kali para usar pfSense", más abajo. Si no, habrá dos equipos con la misma IP.

Opción 2 otra vez → 2 (LAN) → "n":
- IP: `192.168.20.1`
- Subnet: `24`
- Gateway: ENTER (LAN no necesita gateway)
- IPv6: `n`
- DHCP server on LAN: `y`
- Range: `192.168.20.50` a `192.168.20.99`
- Revert HTTP: `n`

### 9. Estado final

![pfSense final state](/assets/img/posts/ad-dfir-lab/pfsense-09-final-state.png){:loading="lazy"}

```
WAN (vtnet0) → 192.168.10.2/24
LAN (vtnet1) → 192.168.20.1/24
```

### 10. Habilitar SSH

Opción 14 (Enable Secure Shell sshd). El usuario por defecto es `admin` / `pfsense`.

## Reconfigurar Kali para usar pfSense

Hasta ahora Kali usaba como gateway el host Proxmox, que antes tenía la 192.168.20.1. Esa IP ahora es de pfSense. Kali tendría que actualizar su default route, pero como su IP estática ya estaba configurada con gateway 192.168.20.1, apunta a pfSense sin tocar nada. Solo hay que comprobarlo:

```bash
qm guest exec 108 -- bash -c "ip route show; ping -c 2 192.168.20.1"
```

También hay que asegurarse de que el host Proxmox ya no tiene la IP `.20.1` (si no lo hiciste antes del paso 8, hazlo ahora):

```bash
ip addr del 192.168.20.1/24 dev vmbr0.20
# Añadir IP de gestión para SSH a pfSense desde el host
ip addr add 192.168.20.254/24 dev vmbr0.20
```

## Verificación

En estos comandos, `PROXMOX` es la IP pública de tu servidor. `sshpass` es una utilidad que le pasa la contraseña a `ssh` para no teclearla; tiene que estar instalada en el host.

```bash
# Kali → internet via pfSense
ssh root@PROXMOX 'qm guest exec 108 -- curl -s -o /dev/null -w "HTTP %{http_code}" https://google.com'
# HTTP 200

# Kali → pfSense LAN
ssh root@PROXMOX 'qm guest exec 108 -- ping -c 2 192.168.20.1'
# 0% packet loss

# SSH a pfSense desde Proxmox
ssh root@PROXMOX 'sshpass -p pfsense ssh admin@192.168.20.1 "ifconfig vtnet0 | grep inet"'
# inet 192.168.10.2 netmask 0xffffff00
```

Falta comprobar que el NAT está activo en pfSense:

```bash
sshpass -p pfsense ssh admin@192.168.20.1 'pfctl -sn | grep -i nat'
# nat on vtnet0 inet from 192.168.20.0/24 to any -> 192.168.10.2 port 1024:65535
```

Cuando Kali se conecta a las Windows VMs aparece como `192.168.10.2`. Esto hay que tenerlo presente al analizar los ataques: el atacante no sale con su IP real (192.168.20.100) sino con la del firewall, que es lo que pasa cuando un atacante externo pivota a través de un dispositivo perimetral.

## Qué deja pasar pfSense por defecto

Por defecto pfSense bloquea todo el tráfico WAN→LAN. En este lab eso se traduce en:
- Kali puede iniciar conexiones hacia las Windows VMs (LAN→WAN está permitido)
- Las Windows VMs no pueden iniciar conexiones hacia Kali (WAN→LAN bloqueado)

Es el escenario que buscamos: un atacante que ya tiene acceso en Kali y que tiene que pivotar desde ahí hacia el dominio, sin que el dominio pueda escanearle de vuelta.

Para ataques más complejos (callbacks de meterpreter, conexiones reverse) añadiremos reglas específicas en pfSense más adelante.

## WireGuard: acceso al lab desde fuera

Hasta aquí todo el acceso al lab es por SSH al host Proxmox (`qm guest exec`, consolas VNC). Para trabajar con las VMs de verdad (RDP a los servidores Windows, abrir el web UI de pfSense, hacer SMB) hace falta una VPN.

WireGuard es una VPN pequeña y rápida. Dos peers intercambian sus claves públicas y con eso tienes un túnel cifrado, por el que llegas a las redes privadas del lab desde tu máquina como si estuvieras dentro. El plan original era ponerlo sobre pfSense, pero acabó en el propio host Proxmox por estas razones:

1. `wireguard-tools` ya está instalado desde la Part 1
2. El host tiene la IP pública de Hetzner y pfSense no
3. El host ya tiene rutas a `vmbr0.10` y `vmbr0.20`
4. Se configura en 5 minutos, frente a 30 o más por la web UI de pfSense

### Server config

```bash
mkdir -p /etc/wireguard && cd /etc/wireguard
umask 077

# Generar claves
wg genkey | tee server-private.key | wg pubkey > server-public.key
wg genkey | tee client-private.key | wg pubkey > client-public.key

cat > /etc/wireguard/wg0.conf <<EOF
[Interface]
Address = 10.99.99.1/24
ListenPort = 51820
PrivateKey = $(cat server-private.key)

PostUp = iptables -A FORWARD -i wg0 -j ACCEPT; iptables -A FORWARD -o wg0 -j ACCEPT; iptables -t nat -A POSTROUTING -o vmbr0 -j MASQUERADE
PostDown = iptables -D FORWARD -i wg0 -j ACCEPT; iptables -D FORWARD -o wg0 -j ACCEPT; iptables -t nat -D POSTROUTING -o vmbr0 -j MASQUERADE

[Peer]
PublicKey = $(cat client-public.key)
AllowedIPs = 10.99.99.2/32
EOF

sysctl -w net.ipv4.ip_forward=1
systemctl enable --now wg-quick@wg0
```

### Client config (PC del operador)

```ini
[Interface]
PrivateKey = <client-private-key>
Address = 10.99.99.2/24
DNS = 192.168.10.10

[Peer]
PublicKey = <server-public-key>
Endpoint = 203.0.113.229:51820
AllowedIPs = 10.99.99.0/24, 192.168.10.0/24, 192.168.20.0/24
PersistentKeepalive = 25
```

`AllowedIPs` incluye las dos VLANs del lab, y por eso desde tu PC puedes hacer RDP a los Windows (192.168.10.x) y SSH a Kali (192.168.20.100).

La línea `DNS` apunta a DC01, que no será servidor DNS hasta la Part 4. Si con el túnel activo tu PC deja de resolver nombres, comenta esa línea hasta entonces.

### Error 0x38 al activar el túnel en Windows

La primera vez que activas el túnel en WireGuard for Windows puede fallar con esto:

```
Failed to setup adapter (problem code: 0x38)
Unable to create network adapter: The device is not ready for use.
```

Es un problema del driver WinTun que aparece cuando había una versión anterior instalada. Se arregla reiniciando el PC. Después del reinicio, abre WireGuard como administrador y el túnel se activa.

### Verificación

Con el túnel conectado:

```bash
# Desde tu PC
ping 192.168.10.10              # DC01-kingslanding
ping 192.168.20.100             # KALI-nightking
mstsc /v:192.168.10.10          # RDP a DC01 (vagrant/vagrant)
```

El certificado RDP confirma el hostname `kingslanding`:

![RDP connection showing kingslanding hostname](/assets/img/posts/ad-dfir-lab/wg-rdp-success.png){:loading="lazy"}

A partir de aquí trabajas con la red corporativa del lab como si estuvieras dentro.

## Qué queda expuesto a internet

pfSense no está expuesto a internet, por tres motivos:

1. Su WAN (192.168.10.2) es una IP privada, RFC1918, no enrutable
2. El host Proxmox no forwardea ningún puerto al lab
3. El firewall de pfSense bloquea todo el tráfico entrante en WAN

Lo único expuesto es el host Proxmox (203.0.113.229), y solo por SSH con clave y por la Web UI con autenticación.

---

*Siguiente: [Part 4: Crowning the Domain Controllers: AD, Forests and Trusts con GOAD]({% post_url es/2026-04-13-ad-dfir-lab-part4-goad %})*

*Anterior: [Part 2: The Seven Kingdoms: Deploying Windows VMs]({% post_url es/2026-04-12-ad-dfir-lab-part2-windows-vms %})*
