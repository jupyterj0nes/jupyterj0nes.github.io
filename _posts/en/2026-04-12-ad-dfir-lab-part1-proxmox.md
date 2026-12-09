---
layout: post
title: "AD DFIR Lab, Part 1. From Bare Metal to Proxmox"
date: 2026-04-12 11:00:00 +0100
category: laboratorio
redirect_from:
  - /en/cases/ad-dfir-lab-part1-proxmox/
lang: en
ref: case-ad-dfir-lab-part1
tags: [dfir, proxmox, hetzner, zfs, lab, installation]
description: "From a blank Hetzner dedicated server to a running Proxmox VE with ZFS, a VLAN-aware bridge and storage ready for VMs, automated over SSH."
comments: true
---

*This is Part 1 of the [AD DFIR Lab]({% post_url en/2026-04-12-ad-dfir-lab-intro %}) series. We start from a freshly provisioned Hetzner dedicated server and end with Proxmox VE installed and ready to create virtual machines.*

## The server

The lab runs on a Hetzner AX41-NVMe from the [Server Auction](https://www.hetzner.com/sb), where Hetzner rents out refurbished servers:

| Component | Specification |
|-----------|---------------|
| CPU | AMD Ryzen 5 3600 (6 cores, 12 threads) |
| RAM | 64 GB DDR4 (Non-ECC) |
| Storage | 2x 512 GB NVMe |
| Network | 1 Gbps, 20 TB/month included |
| Location | Helsinki, Finland |
| Cost | 38.40 EUR/month (VAT included) |

64 GB of RAM fits all 9 lab VMs (35 GB allocated to the VMs and 4 GB for Proxmox and ZFS). The two NVMe drives go in RAID1, for redundancy.

## Before you start

Every phase below runs a script from this series' repo, which has to be at `/root/lab` on the server. You clone it twice: once from the rescue system and again on the freshly installed system after Step 2 of this article, because Step 2 reinstalls the OS and wipes the disk:

```bash
git clone https://github.com/jupyterj0nes/ad-dfir-lab /root/lab
```

The scripts read everything server-specific (your public IP block, the uplink NIC, the ZFS pool name, the rescue image) from `config/lab.env`, so you don't have to dig through the code to adapt them. Copy the example and fill in your values; every `0X-*.sh` picks them up from there:

```bash
cp /root/lab/config/lab.env.example /root/lab/config/lab.env
# then edit config/lab.env: set SERVER_SUBNET and anything that differs from the defaults
```

The IPs you'll see below (`203.0.113.x`) are placeholders; yours will be your server's real ones.

The scripts are in `/root/lab/scripts` and you run them from that folder with `bash`, for example `bash 02-configure-proxmox.sh`. `01` runs in the rescue system (Step 2); `02` and `03` run on the installed system (Steps 3 and 4).

The command blocks in each step are excerpts of what the script does, so you know what happens underneath. You don't have to type them by hand, and they are not the full sequence.

## Step 1: Rescue System

When Hetzner delivers the server, the first step is to boot it into the **Rescue System**, a minimal Linux loaded into RAM from which you install the operating system on the disks.

From the Hetzner Robot panel:
1. Rescue → Activate Linux 64-bit → Note the root password
2. Reset → Hardware Reset

In 2-3 minutes the server boots into rescue and you can log in over SSH:

```bash
ssh root@203.0.113.229
```

On login, the rescue system prints the hardware:

```
CPU1: AMD Ryzen 5 3600 6-Core Processor (Cores 12)
Memory:  64244 MB (Non-ECC)
Disk /dev/nvme0n1: 512 GB (=> 476 GiB)
Disk /dev/nvme1n1: 512 GB (=> 476 GiB)
```

These are two blank NVMe drives with no partition table.

## Step 2: Install Debian with installimage

Hetzner has a tool of its own, `installimage`, that installs the operating system unattended. The script [`01-install-proxmox.sh`](https://github.com/jupyterj0nes/ad-dfir-lab/blob/master/scripts/01-install-proxmox.sh) prepares it and runs it.

### Disk detection

First the script has to find the two NVMe disks. The rescue system also has a loop device (a file the system presents as if it were a disk) that can slip into the detection, hence the filter:

```bash
DISKS=($(lsblk -dnpo NAME,TYPE | grep disk | grep -E "nvme|sd" | cut -d" " -f1 | head -2))
# Result: /dev/nvme0n1 /dev/nvme1n1
```

### installimage configuration

With the disks found, the script writes the configuration for `installimage`:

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

What each part of that file does:

- The two NVMe drives go in software RAID1, so if one fails you don't lose the lab. RAID1 keeps the same data on both disks, and "software" means Linux manages it, with no dedicated controller.
- LVM sits on top, with a 50 GB root volume and 8 GB of swap. LVM is a layer that splits the disk into logical volumes you can create and resize without repartitioning. Swap is disk space the system uses when it runs out of RAM.
- The remaining space in vg0 stays free for ZFS, which is created later.
- The base is Debian 12 Bookworm because that is what Proxmox 8 requires.

```bash
/root/.oldroot/nfs/install/installimage -a -c /tmp/installimage-config
```

Installation takes about 70 seconds. After that, reboot.

## Step 3: Install Proxmox VE

After the reboot the server comes up on a clean Debian 12. The script [`02-configure-proxmox.sh`](https://github.com/jupyterj0nes/ad-dfir-lab/blob/master/scripts/02-configure-proxmox.sh) installs Proxmox and sets up the network, the storage and the tools.

### Repository and packages

The block shows only the two main steps. If you did it by hand, between them you have to add the Proxmox repository key and run `apt-get update`; without that, the install fails.

```bash
# Add Proxmox repo (community, no subscription)
echo "deb [arch=amd64] http://download.proxmox.com/debian/pve bookworm pve-no-subscription" \
    > /etc/apt/sources.list.d/pve.list

# Install Proxmox VE
apt-get install -y proxmox-ve postfix open-iscsi chrony
```

Installing Proxmox takes about 3 minutes. It brings its own kernel (6.8.12-20-pve), the web interface and the virtualization tools.

### VLAN-aware bridge

A VLAN splits one physical network into several isolated virtual ones, each identified by a numeric tag. VMs need a bridge to have networking, and Proxmox uses `vmbr0` as the main one. We configure it as **VLAN-aware** so that this single bridge carries several VLANs, one segment per VM group. The configuration goes in `/etc/network/interfaces`, Debian's network file:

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

With `bridge-vlan-aware yes`, each VM can have its own VLAN tag. Domain VMs will go on VLAN 10, and Kali on VLAN 20.

### ZFS for VM storage

ZFS is a filesystem and a volume manager in one. It stores the VM disks and, because it works copy-on-write, can freeze or roll back their exact state in an instant. That is where the instant snapshots, the compression and reverting the entire lab to a clean state in seconds come from. The pool is created on the space left free in LVM:

```bash
# Create logical volume with 90% of free space
lvcreate -l 90%FREE -n zfsdata vg0

# Create ZFS pool with compression
zpool create -f vmstore /dev/vg0/zfsdata
zfs set compression=lz4 vmstore

# Create datasets
zfs create -p vmstore/images
zfs create -p vmstore/templates
```

The pool is then registered in Proxmox:

```bash
pvesm add zfspool local-zfs -pool vmstore/images -content images,rootdir
```

### Additional tools

```bash
apt-get install -y vim htop tmux wget curl git unzip \
    wireguard-tools qemu-guest-agent libguestfs-tools \
    python3 python3-pip python3-venv jq
```

After one last reboot, now into the Proxmox kernel, the server looks like this:

```
pve-manager/8.4.18 (running kernel: 6.8.12-20-pve)

Storage:
  local        dir       51 GB (ISOs, snippets)
  local-zfs    zfspool  364 GB (VM disks)
```

## Step 4: Download ISOs

The script [`03-download-isos.sh`](https://github.com/jupyterj0nes/ad-dfir-lab/blob/master/scripts/03-download-isos.sh) downloads the ISOs the lab needs. The Linux ones download directly. For Windows we found that there are direct Microsoft CDN URLs that work with `wget`:

| ISO | Size | Download |
|-----|------|----------|
| Windows Server 2019 Eval | 5.0 GB | Direct Microsoft CDN |
| Windows Server 2016 Eval | 6.5 GB | Direct Microsoft CDN |
| Windows 10 Enterprise Eval | 4.5 GB | Direct Microsoft CDN |
| Kali Linux 2026.1 | 4.5 GB | cdimage.kali.org |
| Ubuntu 22.04 Server | 2.0 GB | releases.ubuntu.com |
| pfSense CE | 835 MB | atxfiles.netgate.com |
| VirtIO drivers | 754 MB | fedorapeople.org |

```bash
# Windows ISOs download with browser user-agent
wget --user-agent="Mozilla/5.0" -O windows-server-2019.iso \
    "https://software-download.microsoft.com/download/pr/17763.737.190906-2324.rs5_release_svc_refresh_SERVER_EVAL_x64FRE_en-us_1.iso"
```

That adds up to 24 GB of ISOs, which on Hetzner's bandwidth download in about 10 minutes.

## Resumable scripts

All the scripts use a checkpoint system ([`lib-state.sh`](https://github.com/jupyterj0nes/ad-dfir-lab/blob/master/scripts/lib-state.sh)). If something fails, the script resumes from the last completed step, a re-run skips the steps that are already done, and you can inspect the state of each phase:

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

If the SSH connection drops or there is a temporary error, you run the script again and it carries on where it left off.

## What the server looks like now

At the end of this phase the server has:

- Proxmox VE 8.4 running on Debian 12
- ZFS with 364 GB available for VMs (lz4 compression)
- The vmbr0 bridge, VLAN-aware and ready to separate networks
- 7 ISOs downloaded for creating the VMs
- The web interface at `https://IP:8006`
- All of the above done by 3 resumable scripts

From the blank server it takes about 20 minutes.

---

*Next: [Part 2: The Seven Kingdoms: Deploying Windows VMs with Unattended Install]({% post_url en/2026-04-12-ad-dfir-lab-part2-windows-vms %})*

*Previous: [Introduction: The Iron Throne of DFIR]({% post_url en/2026-04-12-ad-dfir-lab-intro %})*
