---
layout: post
title: "AD DFIR Lab, Part 2. The Seven Kingdoms: Deploying Windows VMs with Unattended Install"
date: 2026-04-12 12:00:00 +0100
category: laboratorio
redirect_from:
  - /en/cases/ad-dfir-lab-part2-windows-vms/
lang: en
ref: case-ad-dfir-lab-part2
tags: [dfir, proxmox, windows, autounattend, virtio, lab]
description: "Creating all 9 lab VMs on Proxmox: 6 Windows with unattended install via autounattend.xml, Ubuntu with cloud-init, and Kali with preseed injected into the initrd."
comments: true
---

*This is Part 2 of the [AD DFIR Lab]({% post_url en/2026-04-12-ad-dfir-lab-intro %}) series. We create all lab VMs with unattended installation.*

## What has to be installed

There are 9 virtual machines:
- 6 Windows (3x Server 2019, 2x Server 2016, 1x Windows 10)
- 1 Ubuntu 22.04
- 1 Kali Linux
- 1 pfSense (left for Part 3)

By hand over VNC that would be hours of clicking, so the idea is that they install themselves.

## Creating VMs with `qm`

Each VM is created with `qm create`, which defines its virtual hardware. For a Windows VM the command is this:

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

What each option does:

| Option | What for |
|--------|----------|
| `virtio-scsi-single` with `iothread=1` | Maximum disk performance, one I/O thread per disk |
| `discard=on,ssd=1` | TRIM, so ZFS reclaims unused space |
| 3 CD-ROMs | The Windows ISO on `ide2`, the VirtIO drivers on `ide0` and the autounattend on `ide3` |
| `tag=10` | VLAN 10 (corporate network) |
| `agent enabled=1` | Enables communication with the QEMU guest agent |

### Full VM table

| VMID | Name | OS | RAM | Disk | VLAN |
|------|------|----|-----|------|------|
| 100 | pfsense | FreeBSD | 1 GB | 8 GB | 10+20 |
| 101 | DC01-kingslanding | Win 2019 | 4 GB | 50 GB | 10 |
| 102 | DC02-winterfell | Win 2019 | 4 GB | 50 GB | 10 |
| 103 | SRV02-castelblack | Win 2019 | 4 GB | 50 GB | 10 |
| 104 | DC03-meereen | Win 2016 | 4 GB | 50 GB | 10 |
| 105 | SRV03-braavos | Win 2016 | 4 GB | 50 GB | 10 |
| 106 | WS01-highgarden | Win 10 | 4 GB | 50 GB | 10 |
| 107 | LNX01-oldtown | Ubuntu 22.04 | 2 GB | 20 GB | 10 |
| 108 | KALI-nightking | Kali Linux | 4 GB | 30 GB | 20 |

In total that is 35 GB of RAM and about 358 GB of disk on ZFS with thin provisioning.

## Windows: autounattend.xml

At boot, Windows Setup looks for an `autounattend.xml` file on the CD-ROM drives. If it finds one, it runs the installation without asking anything.

### VirtIO drivers

Windows doesn't ship VirtIO drivers, and without them the installer can't see the virtual SCSI disk. They are loaded from the VirtIO ISO in the `windowsPE` pass:

```xml
<component name="Microsoft-Windows-PnpCustomizationsWinPE" ...>
  <DriverPaths>
    <PathAndCredentials wcm:action="add" wcm:keyValue="1">
      <Path>D:\vioscsi\2k19\amd64</Path>
    </PathAndCredentials>
    <PathAndCredentials wcm:action="add" wcm:keyValue="2">
      <Path>D:\NetKVM\2k19\amd64</Path>
    </PathAndCredentials>
    <!-- Repeat for E: and F: since drive letter varies -->
  </DriverPaths>
</component>
```

The paths are repeated for `D:`, `E:` and `F:` because the CD drive letter depends on the mount order and changes from one VM to another.

### Edition selection by INDEX

Evaluation ISOs contain several editions. It is easy to end up selecting the edition by name, but names vary between versions. Selecting by INDEX is more reliable:

```xml
<InstallFrom>
  <MetaData wcm:action="add">
    <Key>/IMAGE/INDEX</Key>
    <Value>2</Value>  <!-- Standard with Desktop Experience -->
  </MetaData>
</InstallFrom>
```

`wiminfo`, run from Linux, tells you which index maps to which edition:

```bash
apt-get install -y wimtools
mount -o loop windows-server-2019.iso /mnt/iso
wiminfo /mnt/iso/sources/install.wim
```

```
Index 1: Windows Server 2019 SERVERSTANDARDCORE (Server Core)
Index 2: Windows Server 2019 SERVERSTANDARD (Desktop Experience) ← this one
Index 3: Windows Server 2019 SERVERDATACENTERCORE
Index 4: Windows Server 2019 SERVERDATACENTER
```

A few minutes in, the installer boots and starts copying files on its own:

![Windows Server 2019 installing files](/assets/img/posts/ad-dfir-lab/win-installing-files.png){:loading="lazy"}

About 15 minutes later the VM is at the desktop, with Server Manager open and the firewall disabled:

![Windows Server 2019 desktop ready](/assets/img/posts/ad-dfir-lab/win-server-manager.png){:loading="lazy"}

### No product key needed

Evaluation ISOs don't need a product key. If you include a KMS retail key, the installer answers "No images are available". Leaving out the `ProductKey` block is enough:

```xml
<UserData>
  <AcceptEula>true</AcceptEula>
  <!-- No ProductKey for evaluation -->
</UserData>
```

### Post-install automation

Whatever has to be configured once the install finishes goes in `FirstLogonCommands`. Only three of the file's commands are shown here, which is why the `Order` values (2, 4, 7) are not consecutive:

```xml
<FirstLogonCommands>
  <!-- 1. Permanently disable the firewall -->
  <SynchronousCommand wcm:action="add">
    <Order>2</Order>
    <CommandLine>powershell -Command "Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False"</CommandLine>
  </SynchronousCommand>
  <!-- 2. Enable WinRM for remote administration -->
  <SynchronousCommand wcm:action="add">
    <Order>4</Order>
    <CommandLine>powershell -Command "Enable-PSRemoting -Force -SkipNetworkProfileCheck"</CommandLine>
  </SynchronousCommand>
  <!-- 3. Install the QEMU Guest Agent from the VirtIO ISO -->
  <SynchronousCommand wcm:action="add">
    <Order>7</Order>
    <CommandLine>powershell -Command "$d = (Get-Volume | Where-Object {$_.FileSystemLabel -eq 'virtio-win'}).DriveLetter; if ($d) { Start-Process msiexec.exe -Wait -ArgumentList \"/i ${d}:\guest-agent\qemu-ga-x86_64.msi /qn\" }"</CommandLine>
  </SynchronousCommand>
</FirstLogonCommands>
```

The guest agent is what lets Proxmox talk to the VM: run commands, read its IP or shut it down cleanly.

### The autounattend inside an ISO

For `autounattend.xml` to reach the VM as a CD-ROM, it goes into a tiny ISO:

```bash
apt-get install -y genisoimage
TMPDIR=$(mktemp -d)
cp autounattend-2019.xml ${TMPDIR}/autounattend.xml
genisoimage -o autounattend-2019.iso -J -r ${TMPDIR}/
```

That ISO of a few KB is mounted as `ide3` and Windows Setup finds it by itself.

## Ubuntu: cloud image and cloud-init

On Ubuntu, automating the server ISO with autoinstall is fragile, because there are confirmation prompts that break the automation. It is cleaner to use the **cloud image** with Proxmox's **cloud-init**. A cloud image is an already installed disk, and cloud-init is the mechanism that sets its user, network and SSH keys on first boot.

Before importing the disk, VM 107 has to exist: create it with `qm create` like the others, with the values from the table above.

```bash
# Download cloud image (700 MB vs 2 GB ISO)
wget -O jammy-server-cloudimg-amd64.img \
    "https://cloud-images.ubuntu.com/jammy/current/jammy-server-cloudimg-amd64.img"

# Import as VM disk
qm importdisk 107 jammy-server-cloudimg-amd64.img local-zfs
qm set 107 --scsi0 local-zfs:vm-107-disk-0,iothread=1,discard=on,ssd=1
qm resize 107 scsi0 20G

# Configure cloud-init
qm set 107 --ide2 local-zfs:cloudinit
qm set 107 --ciuser ubuntu --cipassword ubuntu
qm set 107 --ipconfig0 ip=dhcp
qm set 107 --boot order=scsi0
```

The VM boots in about 30 seconds with SSH enabled, with no ISO or installer involved.

The Ubuntu server ISO, on the other hand, asks you to confirm `autoinstall` at a manual prompt even with a seed configured:

![Ubuntu autoinstall prompt blocking install](/assets/img/posts/ad-dfir-lab/ubuntu-autoinstall-prompt.png){:loading="lazy"}

That's why we dropped the ISO and used the cloud image.

**Watch out**: the Ubuntu cloud image is minimal and does not include `qemu-guest-agent`. Proxmox cloud-init doesn't install packages either, it only configures users, network and SSH. After the first boot you have to SSH in and install it:

```bash
ssh ubuntu@VM_IP 'sudo apt install -y qemu-guest-agent && sudo systemctl enable --now qemu-guest-agent'
```

## Kali: Preseed injected into the initrd

Kali was the hardest one to automate. A preseed is a file with the answers to the Debian installer's questions (and Kali is a Debian), and the initrd is the small system the installer loads into memory at boot. There were four problems.

The first is that the official ISO uses `simple-cdd`, with profiles that override any external preseed. The second, that the preseed has to be available before the installer asks for the language, so mounting it as a CD isn't early enough:

![Kali language prompt blocking install](/assets/img/posts/ad-dfir-lab/kali-language-prompt.png){:loading="lazy"}

The third is that the `kali-linux-default` packages ask debconf questions (macchanger, kismet, wireshark, sslh):

![Kali macchanger debconf prompt](/assets/img/posts/ad-dfir-lab/kali-macchanger-prompt.png){:loading="lazy"}

And the fourth, that without DHCP on VLAN 20 the installer fails at network configuration:

![Kali network autoconfiguration failed](/assets/img/posts/ad-dfir-lab/kali-network-failed.png){:loading="lazy"}

### Injecting the preseed into the initrd

`preseed-kali.cfg` is our answer file. The lines that matter are in the next section.

```bash
# Extract ISO
xorriso -osirrox on -indev kali.iso -extract / /tmp/kali-iso

# Inject preseed into initrd
mkdir /tmp/initrd-work && cd /tmp/initrd-work
gzip -d < /tmp/kali-iso/install.amd/initrd.gz | cpio -id
cp preseed-kali.cfg preseed.cfg
find . | cpio -H newc -o | gzip > /tmp/kali-iso/install.amd/initrd.gz

# Patch GRUB — remove simple-cdd
sed -i 's|preseed/file=/cdrom/simple-cdd/default.preseed simple-cdd/profiles=kali,offline desktop=xfce|auto=true priority=critical preseed/file=/preseed.cfg locale=en_US.UTF-8 keymap=us|g' \
    /tmp/kali-iso/boot/grub/grub.cfg

# Repack ISO
xorriso -as mkisofs -r -J -joliet-long -l -cache-inodes \
    -isohybrid-mbr /usr/lib/ISOLINUX/isohdpfx.bin \
    -b isolinux/isolinux.bin -c isolinux/boot.cat \
    -no-emul-boot -boot-load-size 4 -boot-info-table \
    -o kali-preseed.iso /tmp/kali-iso
```

### Static IP and debconf answers

With no pfSense or DHCP on the network yet, Kali gets a static IP. The questions its packages ask also have to be answered in advance:

```
# Static network (VLAN 20)
d-i netcfg/disable_autoconfig boolean true
d-i netcfg/get_ipaddress string 192.168.20.100
d-i netcfg/get_netmask string 255.255.255.0
d-i netcfg/get_gateway string 192.168.20.1
d-i netcfg/get_nameservers string 8.8.8.8

macchanger macchanger/automatically_run boolean false
kismet-capture-common kismet-capture-common/install-setuid boolean true
wireshark-common wireshark-common/install-setuid boolean true
sslh sslh/inetd_or_standalone select standalone
```

### The install loop

When Kali finishes installing and reboots, it boots from the CD-ROM again and re-runs the installer, which asks whether to wipe the existing LVM. The cause is the VM's boot order, which puts IDE ahead of SCSI.

The fix is to remove the ISO and change the boot order after the first complete install:

```bash
qm set 108 --delete ide2
qm set 108 --boot order=scsi0
qm reboot 108
```

## Temporary NAT

With pfSense not configured yet, the VMs have no route to the internet. So that Kali can download packages during the install, the Proxmox host itself does the NAT for now:

```bash
# Create VLAN interfaces on Proxmox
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

Note: with this alone, the host still cannot reach the VMs. You also have to add the VLANs to the bridge's self-port (`bridge vlan add dev vmbr0 vid 10 self`, and the same with `vid 20`). It is explained further down, under "Watch out for VLANs and Hetzner"; do it right now.

This is temporary. In Part 3, routing and NAT move to pfSense.

## QEMU Guest Agent: the one step that has to be done by hand

The guest agent lets Proxmox communicate with the VMs: read their IPs, execute commands, shut them down cleanly. On paper it means installing an MSI. In practice it is the only part of the lab that cannot be fully automated.

### The MSI is not enough

The `qemu-ga-x86_64.msi` on the VirtIO ISO only installs the guest agent service. It does not install the virtio-serial driver, which is the communication channel with Proxmox. Without that driver the service starts but can't talk to the host, and Proxmox reports `QEMU guest agent is not running` even though inside Windows the service is `Running`.

The apparent way out is to install `virtio-win-guest-tools.exe`, the all-in-one installer that includes all the VirtIO drivers (vioserial, balloon, etc.) plus the guest agent. That is where the problem starts.

### What we tried in order to automate it

We tried every way of installing the driver remotely. None worked:

| Attempt | What happened |
|---------|---------------|
| `pnputil /add-driver vioser.inf /install` | "Invalid INF passed as parameter". Backslash paths break on their way through WinRM |
| Copy the drivers from the CD to local disk (`robocopy`, `xcopy`) | WinRM sessions cannot read from CD-ROM drives and the copy returns 0 files |
| Download `virtio-win-guest-tools.exe` over HTTP and run it over WinRM | The installer returns exit 0 and the service is running, but the vioserial driver does not bind to the hardware |
| Scheduled task as SYSTEM | Same result: a "successful" install and the driver not loaded |
| Reinstall the MSI with `ADDLOCAL=ALL` | Doesn't install the vioserial driver either |

In every case PowerShell returns the same thing:
```
Status  FriendlyName
------  ------------
Error   PCI Simple Communications Controller   (VEN_1AF4&DEV_1003)
```

The VirtIO Serial device stays in `Status: Error`, with no driver bound.

### Manual install over VNC

After all those attempts, the conclusion is that the VirtIO installer needs an interactive session to bind kernel-mode drivers to hardware. We found no automated workaround.

![virtio-win-guest-tools installer running interactively](/assets/img/posts/ad-dfir-lab/win-virtio-installer.png){:loading="lazy"}

On each VM you do this:
1. Open the VNC console in the Proxmox web UI
2. Login as `vagrant`/`vagrant`
3. Open PowerShell as administrator
4. Run: `D:\virtio-win-guest-tools.exe` (the letter may be `E:` or `F:`; it is the CD drive labelled `virtio-win`)
5. Click through the wizard: Next → Install → Finish
6. `Restart-Computer -Force`

After the reboot, the vioserial driver loads and the guest agent connects to Proxmox.

It is roughly 1 minute per VM, and with 6 Windows VMs that makes 6 minutes of manual work. This is the only step of the lab that can't be automated. From there on, everything else can be done through the guest agent.

## Watch out for VLANs and Hetzner

This mistake nearly cost us the server. During provisioning we temporarily placed the VMs on the bridge without a VLAN tag so they could get DHCP, and their virtual MAC addresses leaked to Hetzner's physical network. Next came an abuse email from Hetzner threatening to lock the server.

**Never remove the VLAN tag from VMs on a Hetzner dedicated server.** Use VLAN interfaces on the host instead:

```bash
# Create VLAN interfaces on Proxmox
ip link add link vmbr0 name vmbr0.10 type vlan id 10
ip addr add 192.168.10.1/24 dev vmbr0.10

# CRITICAL: add VLANs to bridge self-port
bridge vlan add dev vmbr0 vid 10 self
bridge vlan add dev vmbr0 vid 20 self
```

Without `bridge vlan add dev vmbr0 vid 10 self`, the host cannot communicate with VMs on VLAN 10 even if the `vmbr0.10` interface exists.

## The VMs after the install

After about 20 minutes of unattended installation:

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

That is 8 VMs installed without answering a single installer prompt. The only manual part is the 6 minutes or so of guest agent work on Windows. Each one ends up like this:
- Windows: with guest agent (after that manual step), WinRM, RDP, firewall disabled, `vagrant/vagrant` credentials
- Ubuntu: with SSH, cloud-init, `ubuntu/ubuntu`
- Kali: with `kali-linux-default`, SSH, `kali/kali`

The code is in [`04-create-vms.sh`](https://github.com/jupyterj0nes/ad-dfir-lab/blob/master/scripts/04-create-vms.sh) and [`autounattend/`](https://github.com/jupyterj0nes/ad-dfir-lab/tree/master/autounattend).

## Post-install configuration through the guest agent

With the guest agent running on all 8 VMs (the 6 Windows, Ubuntu and Kali), the rest of the configuration is trivial. There is no need for WinRM or manual SSH: `qm guest exec` from Proxmox turned out more reliable for us than either.

```bash
# Set static IP + hostname on DC01 from Proxmox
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

A check from inside the VM, over VNC:

![Windows ipconfig showing the assigned IP](/assets/img/posts/ad-dfir-lab/win-ipconfig.png){:loading="lazy"}

Once the config is applied to all 6 Windows VMs, they are rebooted through guest exec as well:

```bash
qm guest exec 101 -- cmd /c "shutdown /r /t 5 /f"
```

What is left is cleanup: removing the installation ISOs and setting the boot order.

```bash
for VMID in 101 102 103 104 105 106; do
    qm set $VMID --delete ide2  # Windows ISO
    qm set $VMID --delete ide0  # VirtIO ISO
    qm set $VMID --delete ide3  # autounattend ISO
    qm set $VMID --boot order=scsi0
done
```

## Final state

After the post-install configuration, the lab looks like this:

| VMID | Hostname | IP | Role |
|------|----------|-----|------|
| 101 | kingslanding | 192.168.10.10 | Root DC, sevenkingdoms.local |
| 102 | winterfell | 192.168.10.11 | Child DC, north.sevenkingdoms.local |
| 103 | castelblack | 192.168.10.12 | IIS + MSSQL + shares |
| 104 | meereen | 192.168.10.13 | Root DC, essos.local |
| 105 | braavos | 192.168.10.14 | Cross-forest server |
| 106 | highgarden | 192.168.10.20 | Win10 workstation |
| 107 | oldtown | DHCP | Ubuntu (Linux client) |
| 108 | nightking | 192.168.20.100 | Kali (attacker) |

That is 8 machines configured, with Game of Thrones hostnames, static IPs in VLAN 10 (corporate) and Kali isolated in VLAN 20.

Next comes configuring pfSense as a router between the two VLANs and, after that, deploying Active Directory with GOAD.

---

*Next: [Part 3: Beyond the Wall: pfSense, VLANs and Network Segmentation]({% post_url en/2026-04-12-ad-dfir-lab-part3-pfsense %})*

*Previous: [Part 1: From Bare Metal to Proxmox]({% post_url en/2026-04-12-ad-dfir-lab-part1-proxmox %})*
