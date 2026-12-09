---
layout: post
title: "AD DFIR Lab, Part 4. Crowning the Domain Controllers: Active Directory with GOAD"
date: 2026-04-13 10:00:00 +0100
category: laboratorio
redirect_from:
  - /en/cases/ad-dfir-lab-part4-goad/
lang: en
ref: case-ad-dfir-lab-part4
tags: [dfir, active-directory, goad, ansible, kerberos, lab]
description: "Deploying the lab's two forests using GOAD's Ansible playbooks. DC01 promoted to sevenkingdoms.local, DC02 to north.sevenkingdoms.local (child), DC03 to essos.local (second forest), and a bidirectional cross-forest trust."
comments: true
---

*This is Part 4 of the [AD DFIR Lab]({% post_url en/2026-04-12-ad-dfir-lab-intro %}) series. We deploy the entire Active Directory structure: two forests, a child domain and the cross-forest trust.*

## Why GOAD

[GOAD (Game of Active Directory)](https://github.com/Orange-Cyberdefense/GOAD) by Orange Cyberdefense is the reference open source project for vulnerable AD environments. It is tested and maintained, and it reproduces dozens of vulnerabilities seen in real environments: AS-REP Roasting, Kerberoasting, ADCS ESC1-ESC13, ACL abuse, cross-forest trust attacks, MSSQL trusted links, etc.

Writing it ourselves from scratch made no sense. It is already done, and thoroughly tested by a company that lives off pentesting AD.

## The plan: use the playbooks and ignore the launcher

GOAD has a Python launcher (`goad.py`) that orchestrates everything: it provisions the VMs with Terraform/Vagrant for whichever provider you choose (AWS, Azure, Proxmox, VMware...) and then runs the Ansible playbooks.

We already have the VMs, so we skip the launcher and use the playbooks directly, with our own inventory pointing at our IPs. It is faster and gives more control.

Some vocabulary first. A **forest** is the top-level container of an Active Directory install. A **domain** lives inside it, and a forest can hold several in a parent/child tree (here `north` is a child of `sevenkingdoms`). A **trust** is a link that lets accounts in one domain or forest authenticate against another. Our lab has a bidirectional trust between the two forests, which is what makes the cross-forest attacks possible. Throughout this part, VM IDs `101`-`108` refer to the hosts in Part 2's VM table.

And about the tool: **Ansible** configures machines remotely from YAML files called **playbooks**, and the **inventory** is the file that tells it which machines to act on and how to connect to them.

With the launcher skipped, its two dependencies have to be installed by hand: clone GOAD and put Ansible on the Proxmox host.

```bash
git clone https://github.com/Orange-Cyberdefense/GOAD /root/GOAD
apt-get install -y ansible python3-pip
pip3 install --break-system-packages pywinrm
```

## Adapting IPs

GOAD upstream expects specific IPs, and not all of ours matched:

| Host | GOAD IP | Our IP (before) |
|------|---------|-----------------|
| dc01 (kingslanding) | 192.168.10.10 | 192.168.10.10 ✓ |
| dc02 (winterfell) | 192.168.10.11 | 192.168.10.11 ✓ |
| dc03 (meereen) | 192.168.10.12 | 192.168.10.13 ✗ |
| srv02 (castelblack) | 192.168.10.22 | 192.168.10.12 ✗ |
| srv03 (braavos) | 192.168.10.23 | 192.168.10.14 ✗ |
| ws01 (highgarden) | 192.168.10.31 | 192.168.10.20 ✗ |
| lx01 (oldtown) | 192.168.10.32 | DHCP ✗ |

We had three wrong and two were extras from GOAD extensions we didn't know about. We fixed it by renumbering our VMs to match GOAD upstream, so that no GOAD file has to be touched.

```bash
# Reconfigure IPs via guest agent (example)
qm guest exec 103 -- powershell -Command '
    $a = Get-NetAdapter | Where-Object { $_.Status -eq "Up" } | Select-Object -First 1
    Get-NetIPAddress -InterfaceIndex $a.ifIndex -AddressFamily IPv4 | Remove-NetIPAddress -Confirm:$false
    Remove-NetRoute -InterfaceIndex $a.ifIndex -Confirm:$false
    New-NetIPAddress -InterfaceIndex $a.ifIndex -IPAddress 192.168.10.22 -PrefixLength 24 -DefaultGateway 192.168.10.1
'
```

**Watch out**: if the new IP uses the same gateway as the old one, `New-NetIPAddress` fails with "Instance DefaultGateway already exists". You have to delete the route first with `Remove-NetRoute`.

## Adapted inventory

GOAD's playbooks assume many specific groups in the inventory: `parent_dc`, `child_dc`, `dc`, `iis`, `mssql`, `adcs`, `trust`, `defender_on/off`, `update`, `no_update`, `laps_*`, etc. If one is missing, the playbooks skip it without a warning and don't do what they should.

The cleanest way is to copy the full group set from `/root/GOAD/ad/GOAD/data/inventory` and override only the connection vars with ours:

```ini
[default]
dc01 ansible_host=192.168.10.10 dns_domain=dc01 dict_key=dc01
dc02 ansible_host=192.168.10.11 dns_domain=dc01 dict_key=dc02
srv02 ansible_host=192.168.10.22 dns_domain=dc02 dict_key=srv02
dc03 ansible_host=192.168.10.12 dns_domain=dc03 dict_key=dc03
srv03 ansible_host=192.168.10.23 dns_domain=dc03 dict_key=srv03
ws01 ansible_host=192.168.10.31 dns_domain=dc01 dict_key=ws01 ansible_winrm_transport=ntlm
lx01 ansible_host=192.168.10.32 dict_key=lx01

[windows]
dc01
dc02
srv02
dc03
srv03
ws01

[windows:vars]
ansible_user=vagrant
ansible_password=vagrant
ansible_connection=winrm
ansible_winrm_transport=basic
ansible_port=5985
ansible_winrm_scheme=http

[linux]
lx01

[linux:vars]
ansible_connection=ssh
ansible_user=ubuntu
ansible_python_interpreter=/usr/bin/python3

# === GOAD groups (from ad/GOAD/data/inventory) ===
[domain]
dc01
dc02
dc03
srv02
srv03

[parent_dc]
dc01
dc03

[child_dc]
dc02

[trust]
dc01
dc03

[adcs]
dc01
srv03

[iis]
srv02

[mssql]
srv02
srv03

# ... and many more
```

The block is cut short: the remaining groups are copied as they are from the GOAD file named above. Our inventory is saved at `/root/lab/goad/inventory`, the path we will use when running the playbooks.

## The problem of DNS before there is DNS

`build.yml`, the first playbook, needs to install `NuGet` from the PowerShell Gallery, and it fails with this:

```
Install-PackageProvider : No match was found for the specified search criteria
for the provider 'NuGet'. The package provider requires 'PackageManagement'
and 'Provider' tags.
```

The reason is that the VMs have `192.168.10.10` (DC01) as DNS, but DC01 isn't a DNS server yet. That is configured by `ad-parent_domain.yml`. Without working DNS, the VMs can't resolve `powershellgallery.com` or download anything.

The fix is to set 8.8.8.8 as temporary DNS on all the Windows VMs. GOAD will change the DNS later, when it promotes the DCs:

```bash
for VMID in 101 102 103 104 105 106; do
    qm guest exec $VMID -- powershell -Command '
        Set-DnsClientServerAddress -InterfaceIndex (Get-NetAdapter |
            Where-Object { $_.Status -eq "Up" } | Select -First 1).ifIndex `
            -ServerAddresses 8.8.8.8,1.1.1.1
    '
done
```

The inventory also needs `force_dns_server=no`, so that GOAD doesn't reset it.

## The playbook chain

For the "GOAD" lab (the full one, with two forests, child and trust) the order is this:

```
1.  build.yml          — common settings, keyboard, DNS
2.  ad-servers.yml     — hostname/timezone setup
3.  ad-parent_domain.yml — promote DC01 + DC03 to Domain Controllers
4.  ad-child_domain.yml  — promote DC02 as child of sevenkingdoms.local
5.  wait5m.yml         — wait for child domain replication
6.  ad-members.yml     — join SRV02 and SRV03 to their domains
7.  ad-trusts.yml      — establish cross-forest trust
8.  ad-data.yml        — create users, groups, OUs (the Stark, Targaryen, etc.)
9.  ad-gmsa.yml        — Group Managed Service Accounts
10. laps.yml           — LAPS
11. ad-relations.yml   — group memberships
12. adcs.yml           — Active Directory Certificate Services with vulnerable templates
13. ad-acl.yml         — abusable ACLs (DCSync paths, GenericAll, etc.)
14. servers.yml        — IIS, MSSQL, file shares
15. security.yml       — Defender configuration
16. vulnerabilities.yml — final vulnerable configuration
```

Each one runs from the playbooks folder of the GOAD repo (`/root/GOAD/ansible`), passing it our inventory:
```bash
ansible-playbook -i /root/lab/goad/inventory build.yml
```

## Snapshots during deploy

Before each delicate playbook we take a ZFS snapshot, to be able to roll back if something breaks:

```bash
for VMID in 100 101 102 103 104 105 106 107 108; do
    qm snapshot $VMID parent-domains-up \
        --description "After ad-parent_domain.yml: 2 forests created"
done
```

ZFS snapshots are instant and take almost no disk space, until the content changes a lot. If the next playbook breaks something, `qm rollback` takes you back to the previous state in seconds. The syntax is `qm rollback <VMID> <snapshot-name>`, once per VM.

## Result after the first 7 playbooks

After running from `build.yml` through `ad-trusts.yml`:

```powershell
# On DC01 (kingslanding)
PS> (Get-WmiObject Win32_ComputerSystem).Domain
sevenkingdoms.local

# On DC03 (meereen)  
PS> (Get-WmiObject Win32_ComputerSystem).Domain
essos.local

# On DC02 (winterfell)
PS> (Get-WmiObject Win32_ComputerSystem).Domain
north.sevenkingdoms.local

# Trust verified
PS> Get-ADTrust -Filter *
Name: essos.local
Direction: BiDirectional
Source: sevenkingdoms.local
Target: essos.local
TrustType: Forest
```

With that, the whole AD structure is in place and working:

```
Forest 1: sevenkingdoms.local
├── sevenkingdoms.local
│   └── DC01 (kingslanding) — Root DC, ADCS pending
└── north.sevenkingdoms.local
    ├── DC02 (winterfell) — Child DC
    └── SRV02 (castelblack) — member server

Forest 2: essos.local
└── essos.local
    ├── DC03 (meereen) — Root DC
    └── SRV03 (braavos) — member server

         ↕ Cross-forest trust ↕
```

The data playbooks are still to run (`ad-data.yml`, `ad-relations.yml`, `ad-acl.yml`). They create Jon Snow, Sansa Stark, Daenerys, Brandon Stark and the rest of the cast, with their deliberately weak passwords and abusable ACLs. After them come `adcs.yml`, `servers.yml` and `vulnerabilities.yml`, which finish the vulnerable configuration.

---

*Next: [Part 5: The Smallfolk: Users, Groups and Vulnerabilities in GOAD](/en/laboratorio/ad-dfir-lab-part5-users-vulns/)*

*Previous: [Part 3: Beyond the Wall: pfSense, VLANs and Network Segmentation]({% post_url en/2026-04-12-ad-dfir-lab-part3-pfsense %})*
