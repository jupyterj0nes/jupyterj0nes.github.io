---
layout: post
title: "AD DFIR Lab, Part 3. Beyond the Wall: pfSense, VLANs and Network Segmentation"
date: 2026-04-12 15:00:00 +0100
category: laboratorio
redirect_from:
  - /en/cases/ad-dfir-lab-part3-pfsense/
lang: en
ref: case-ad-dfir-lab-part3
tags: [dfir, pfsense, vlan, network, lab, proxmox]
description: "Deploying pfSense as router/firewall between the corporate network (VLAN 10) and the attack network (VLAN 20). Kali has to pivot through pfSense to reach the domain, the way an attacker would."
comments: true
---

*This is Part 3 of the [AD DFIR Lab]({% post_url en/2026-04-12-ad-dfir-lab-intro %}) series. We configure pfSense to separate the attack network from the corporate network, forcing Kali to pivot like an external attacker.*

## Why pfSense

In [Part 2]({% post_url en/2026-04-12-ad-dfir-lab-part2-windows-vms %}) we created the VMs split across two VLANs:
- VLAN 10 (192.168.10.0/24): the corporate network, with all the DCs, servers and workstations
- VLAN 20 (192.168.20.0/24): the isolated network where Kali lives

VLANs alone don't do much. They need a router that decides what traffic passes from one to the other, and pfSense does that job.

It could be done with `iptables` on Proxmox itself. We chose pfSense because a corporate network has a dedicated firewall between segments, and reproducing that in the lab gives more representative forensic artifacts. pfSense also logs every blocked or allowed connection, like an enterprise firewall does, and its web UI lets you set up controlled pivoting scenarios without touching `iptables`.

## Why the pfSense install is manual

Windows has autounattend, Ubuntu has cloud-init and Kali the preseed in the initrd. pfSense has no reliable unattended installation mechanism. Projects like `mfsBSD` allow some automation, but for an install you do once they are more work than doing it by hand.

The install takes about 5 minutes over VNC. The whole of it follows.

## Step-by-step installation

Before you start, VM 100 has to exist. Create it with `qm create` like the ones in Part 2 (1 GB of RAM and 8 GB of disk, per the table there), with the pfSense ISO on `ide2` and two network cards: `--net0` with `tag=10` and `--net1` with `tag=20`.

### 1. Accept copyright

The VM boots from the pfSense ISO (`pfSense-CE-2.7.2-RELEASE-amd64.iso`):

![pfSense installer copyright notice](/assets/img/posts/ad-dfir-lab/pfsense-01-installer.png){:loading="lazy"}

Enter to Accept.

### 2. ZFS partitioning

Go through the install menu, one screen after another:

1. Install
2. Keymap: keep the default
3. Partitioning: Auto (ZFS)
4. Install
5. Pool type: Stripe (a single disk, no redundancy)
6. Select disk:

![pfSense ZFS disk selection](/assets/img/posts/ad-dfir-lab/pfsense-02-zfs-disk.png){:loading="lazy"}

Space to mark `da0`, Tab to OK, Enter.

### 3. Confirm wipe

![pfSense confirm wipe disk](/assets/img/posts/ad-dfir-lab/pfsense-03-confirm-wipe.png){:loading="lazy"}

Answer YES here. The disk is empty, so there is nothing to lose.

### 4. Remove the ISO before first boot

**Watch out**: when pfSense finishes installing and reboots, it boots from the ISO again. It has to be removed from Proxmox:

```bash
qm stop 100 --timeout 5
qm set 100 --delete ide2
qm set 100 --boot order=scsi0
qm start 100
```

Otherwise pfSense asks to reinstall on every boot. It is the same problem we had with Kali in Part 2.

### 5. Initial interface setup

The names are the reverse of what you would expect. Here pfSense's WAN is the corporate network (VLAN 10) and its LAN is the attack network (VLAN 20). That is because pfSense lets traffic out from LAN to WAN and blocks the opposite, and we want Kali (LAN) to be able to start connections to the domain (WAN) and not the other way round.

On the first boot of the installed system, pfSense asks about interface configuration:

![pfSense VLAN setup prompt](/assets/img/posts/ad-dfir-lab/pfsense-04-vlan-prompt.png){:loading="lazy"}

- "Should VLANs be set up now?" → "n" (no, VLANs are handled by Proxmox at the bridge level)
- "Enter the WAN interface name" → "vtnet0" (our `--net0` with `tag=10`)

![pfSense WAN interface assignment](/assets/img/posts/ad-dfir-lab/pfsense-05-wan-interface.png){:loading="lazy"}

- "Enter the LAN interface name" → "vtnet1" (our `--net1` with `tag=20`)
- Confirm → "y"

### 6. The console menu

That brings up the pfSense main menu:

![pfSense console menu](/assets/img/posts/ad-dfir-lab/pfsense-06-console-menu.png){:loading="lazy"}

By default pfSense has taken DHCP on WAN (`192.168.10.50`, from Proxmox's temporary dnsmasq) and LAN is at `192.168.1.1`. Both have to change to the lab IPs.

### 7. Configure static WAN IP

Option 2 (Set interface IP) → 1 (WAN) → "n" (no DHCP):

![pfSense set IP](/assets/img/posts/ad-dfir-lab/pfsense-07-set-ip.png){:loading="lazy"}

- IP: `192.168.10.2`
- Subnet: `24`
- Gateway: `192.168.10.1` (Proxmox host, doing NAT to internet)
- Default gateway: `y`
- IPv6: `n`
- DHCP server on WAN: `n` (Windows VMs have static IPs)

![pfSense WAN config result](/assets/img/posts/ad-dfir-lab/pfsense-08-wan-config.png){:loading="lazy"}

### 8. Configure static LAN IP

Before this step, remove the IP `192.168.20.1` from the Proxmox host, which has held it since Part 2. It is the `ip addr del` block in the "Reconfigure Kali to use pfSense" section, further down. Otherwise two machines will have the same IP.

Option 2 again → 2 (LAN) → "n":
- IP: `192.168.20.1`
- Subnet: `24`
- Gateway: ENTER (LAN doesn't need a gateway)
- IPv6: `n`
- DHCP server on LAN: `y`
- Range: `192.168.20.50` to `192.168.20.99`
- Revert HTTP: `n`

### 9. Final state

![pfSense final state](/assets/img/posts/ad-dfir-lab/pfsense-09-final-state.png){:loading="lazy"}

```
WAN (vtnet0) → 192.168.10.2/24
LAN (vtnet1) → 192.168.20.1/24
```

### 10. Enable SSH

Option 14 (Enable Secure Shell sshd). The default user is `admin` / `pfsense`.

## Reconfigure Kali to use pfSense

Until now Kali's gateway was the Proxmox host, which used to hold 192.168.20.1. That IP now belongs to pfSense. Kali would need to update its default route, but since its static config was already set with gateway 192.168.20.1, it points to pfSense with no change. It only has to be checked:

```bash
qm guest exec 108 -- bash -c "ip route show; ping -c 2 192.168.20.1"
```

Also make sure the Proxmox host no longer holds `.20.1` (if you did not do it before step 8, do it now):

```bash
ip addr del 192.168.20.1/24 dev vmbr0.20
# Add management IP for SSH to pfSense from the host
ip addr add 192.168.20.254/24 dev vmbr0.20
```

## Verification

In these commands, `PROXMOX` is your server's public IP. `sshpass` is a utility that hands the password to `ssh` so you don't type it; it has to be installed on the host.

```bash
# Kali → internet via pfSense
ssh root@PROXMOX 'qm guest exec 108 -- curl -s -o /dev/null -w "HTTP %{http_code}" https://google.com'
# HTTP 200

# Kali → pfSense LAN
ssh root@PROXMOX 'qm guest exec 108 -- ping -c 2 192.168.20.1'
# 0% packet loss

# SSH to pfSense from Proxmox
ssh root@PROXMOX 'sshpass -p pfsense ssh admin@192.168.20.1 "ifconfig vtnet0 | grep inet"'
# inet 192.168.10.2 netmask 0xffffff00
```

The last check is that NAT is active on pfSense:

```bash
sshpass -p pfsense ssh admin@192.168.20.1 'pfctl -sn | grep -i nat'
# nat on vtnet0 inet from 192.168.20.0/24 to any -> 192.168.10.2 port 1024:65535
```

When Kali connects to the Windows VMs it appears as `192.168.10.2`. Keep this in mind when analyzing the attacks: the attacker doesn't show up with its real IP (192.168.20.100) but with the firewall's, which is what happens when an external attacker pivots through a perimeter device.

## What pfSense lets through by default

By default pfSense blocks all WAN→LAN traffic. In this lab that means:
- Kali can initiate connections to the Windows VMs (LAN→WAN is allowed)
- The Windows VMs cannot initiate connections to Kali (WAN→LAN is blocked)

That is the scenario we are after: an attacker who already has access on Kali and has to pivot from there into the domain, without the domain being able to scan back.

For more complex attacks (meterpreter callbacks, reverse connections) we'll add specific rules in pfSense later.

## WireGuard: lab access from outside

So far all lab access goes over SSH to the Proxmox host (`qm guest exec`, VNC consoles). Working with the VMs properly (RDP to the Windows servers, opening the pfSense web UI, doing SMB) takes a VPN.

WireGuard is a small, fast VPN. Two peers exchange their public keys and that gives you an encrypted tunnel, through which you reach the lab's private networks from your own machine as if you were inside. The original plan was to run it on pfSense, but it ended up on the Proxmox host itself for these reasons:

1. `wireguard-tools` is already installed since Part 1
2. The host has the public Hetzner IP and pfSense doesn't
3. The host already has routes to `vmbr0.10` and `vmbr0.20`
4. It is set up in 5 minutes, against 30 or more through the pfSense web UI

### Server config

```bash
mkdir -p /etc/wireguard && cd /etc/wireguard
umask 077

# Generate keys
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

### Client config (operator's PC)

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

`AllowedIPs` includes both lab VLANs, which is why from your PC you can RDP to the Windows machines (192.168.10.x) and SSH to Kali (192.168.20.100).

The `DNS` line points to DC01, which will not be a DNS server until Part 4. If your PC stops resolving names while the tunnel is up, comment that line out until then.

### Error 0x38 when activating the tunnel on Windows

The first time you activate the tunnel in WireGuard for Windows it can fail with this:

```
Failed to setup adapter (problem code: 0x38)
Unable to create network adapter: The device is not ready for use.
```

It is a WinTun driver issue that shows up when a previous version was installed. Rebooting the PC fixes it. After the reboot, open WireGuard as administrator and the tunnel activates.

### Verification

With the tunnel connected:

```bash
# From your PC
ping 192.168.10.10              # DC01-kingslanding
ping 192.168.20.100             # KALI-nightking
mstsc /v:192.168.10.10          # RDP to DC01 (vagrant/vagrant)
```

The RDP certificate confirms the `kingslanding` hostname:

![RDP connection showing kingslanding hostname](/assets/img/posts/ad-dfir-lab/wg-rdp-success.png){:loading="lazy"}

From here on you work with the lab's corporate network as if you were inside it.

## What is exposed to the internet

pfSense is not exposed to the internet, for three reasons:

1. Its WAN (192.168.10.2) is a private IP, RFC1918, not routable
2. The Proxmox host doesn't forward any port to the lab
3. The pfSense firewall blocks all inbound WAN traffic

The only thing exposed is the Proxmox host (203.0.113.229), and only over SSH with a key and the authenticated Web UI.

---

*Next: [Part 4: Crowning the Domain Controllers: AD, Forests and Trusts with GOAD]({% post_url en/2026-04-13-ad-dfir-lab-part4-goad %})*

*Previous: [Part 2: The Seven Kingdoms: Deploying Windows VMs]({% post_url en/2026-04-12-ad-dfir-lab-part2-windows-vms %})*
