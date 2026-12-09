---
layout: post
title: "The Iron Throne of DFIR: Building an Active Directory Lab for Forensic Training"
date: 2026-04-12 10:00:00 +0100
category: laboratorio
redirect_from:
  - /en/cases/ad-dfir-lab-intro/
lang: en
ref: case-ad-dfir-lab-intro
tags: [dfir, active-directory, lab, proxmox, goad, hetzner, forensics]
description: "Complete series on building an Active Directory lab with two forests, nine VMs, pre-built vulnerabilities and advanced auditing, automated on a Hetzner dedicated server for 38 EUR a month."
comments: true
---

## Why build an Active Directory of your own

Most of the incidents investigated in a company happen in an Active Directory. Kerberoasting, lateral movement with PsExec, DCSync, ADCS abuse: they come up in one case after another. The trouble is that there are few places to practice the forensic side of all that.

In case some of those names are new to you, briefly. Kerberoasting is requesting Kerberos service tickets to crack the service account's password at home, without touching the network. PsExec runs commands on another Windows machine over the network. DCSync is posing as a domain controller so that another one hands you the password hashes. And ADCS is Active Directory's certificate service, which when misconfigured lets you request certificates in the name of another user. They all come back, in more detail, along the series.

Certification labs fall short, and on the online platforms you share the environment with other people and live with its restrictions. I wanted a lab of my own: with its domain, its users and its network noise, one I could attack and then pull forensic images from to analyze them the same way as in a case.

## What we're building

A whole Active Directory, built on [GOAD (Game of Active Directory)](https://github.com/Orange-Cyberdefense/GOAD) by Orange Cyberdefense. That is where the Game of Thrones names come from:

```
Hetzner AX41-NVMe (Ryzen 5 3600, 64 GB RAM, 2x512 GB NVMe) — 38 EUR/month

VLAN 10 — Corporate Network (192.168.10.0/24)
  DC01  kingslanding   Win Server 2019   Root DC, ADCS, DNS, DHCP
  DC02  winterfell     Win Server 2019   Child domain: north.sevenkingdoms.local
  SRV02 castelblack    Win Server 2019   IIS, MSSQL, file shares, WinRM
  DC03  meereen        Win Server 2016   Second forest: essos.local
  SRV03 braavos        Win Server 2016   Cross-forest trust
  WS01  highgarden     Windows 10        Domain workstation
  LNX01 oldtown        Ubuntu 22.04      SSSD + AD authentication

VLAN 20 — Attack Network (192.168.20.0/24)
  KALI  nightking      Kali Linux        Impacket, BloodHound, Certipy, Rubeus...

pfSense firewall between VLANs — Kali must pivot, just like a real engagement.
```

That makes two forests with a trust in both directions, three domains and nine virtual machines (the eight in the list plus pfSense). There are about 46 users across the three domains, the ones GOAD creates; I did not run BadBlood to generate thousands. The vulnerabilities come pre-built: AS-REP Roasting, Kerberoasting, delegation, ADCS from ESC1 to ESC13 in essos.local and ACL abuse, among others.

## What it is for afterwards

GOAD already gives you a vulnerable environment. What this lab adds is being able to run the investigation from start to finish, over and over:

1. Generate the background noise: two years of simulated office activity before any attack (Part 8).
2. Take a snapshot of the clean state.
3. Launch an attack from Kali, by hand or with a script.
4. Pull the forensic images of the compromised machines, as raw compressed with zstd (Part 9).
5. Analyze them with whatever you use: masstin, Volatility, plaso.
6. Go back to the snapshot and repeat with another attack.

Each attack leaves its traces, and part of the exercise is finding them. These are the events you will look at most:

| Event | Log | What it says |
|---|---|---|
| 4624 | Security | A successful logon |
| 4769 | Security | A Kerberos service ticket was requested |
| 4662 | Security | An operation on an Active Directory object |
| 1 | Sysmon | A process was created, with its command line |
| 4104 | PowerShell | The text of the script that ran |

## The series

Each part has its scripts in the repository and also covers what went wrong along the way:

| Part | Title | Content |
|------|-------|---------|
| **Part 1** | [From Bare Metal to Proxmox]({% post_url en/2026-04-12-ad-dfir-lab-part1-proxmox %}) | Hetzner server, rescue system, installing Proxmox VE with ZFS |
| **Part 2** | [The Seven Kingdoms: Deploying Windows VMs]({% post_url en/2026-04-12-ad-dfir-lab-part2-windows-vms %}) | Creating VMs, autounattend, VirtIO drivers |
| **Part 3** | [Beyond the Wall: pfSense, VLANs and Network Segmentation]({% post_url en/2026-04-12-ad-dfir-lab-part3-pfsense %}) | pfSense, VLAN 10/20, NAT, WireGuard |
| **Part 4** | [Crowning the Domain Controllers: AD, Forests and Trusts]({% post_url en/2026-04-13-ad-dfir-lab-part4-goad %}) | GOAD, domains, forests, cross-trust |
| **Part 5** | [The Smallfolk: Users, Groups and Vulnerabilities]({% post_url en/2026-04-13-ad-dfir-lab-part5-users-vulns %}) | Catalog of users, groups, AS-REP, Kerberoast, ADCS, ACLs |
| **Part 6** | [Ravens and Whispers: Audit Configuration]({% post_url en/2026-04-13-ad-dfir-lab-part6-audit %}) | Sysmon, audit policy, PowerShell logging, auditd |
| **Part 7** | [The Night King Rises: Kali as Attack Platform]({% post_url en/2026-04-13-ad-dfir-lab-part7-kali %}) | Offensive tools, configuration, AS-REP roast test |
| **Part 7.5** | [Keeping the Kingdoms Alive: Eval Licenses and Lab Longevity]({% post_url en/2026-04-13-ad-dfir-lab-part7-5-licenses %}) | Wall-clock eval test, rearm limits, Telegram alerts |
| **Part 8** | [A Day in the Realm: Generating Two Years of Historical Noise]({% post_url en/2026-04-13-ad-dfir-lab-part8-historical-noise %}) | Day-as-iteration, Spanish calendar, personas, parallel clock travel, wlms gotcha |
| **Part 9** | [Collecting the Evidence: Forensic Imaging Pipeline]({% post_url en/2026-04-15-ad-dfir-lab-part9-forensic-imaging %}) | ZFS clones, dd + zstd streaming over SSH, real 52m 42GB benchmark |
| **Part 10** | Fire and Blood: Attack Scenarios and Forensic Analysis | Attacks, image export, analysis with masstin |

## Cost

| Item | Cost/month |
|------|-----------|
| Hetzner AX41-NVMe (64 GB RAM, 2x512 GB NVMe) | 38 EUR |
| Windows licenses (evaluation, reset via ZFS snapshot) | 0 |
| Proxmox VE (community edition) | 0 |
| GOAD + tools | 0 (open source) |
| **Total** | **38 EUR/month** |

## Repository

The scripts are on GitHub: [ad-dfir-lab](https://github.com/jupyterj0nes/ad-dfir-lab).

---

*Next: [Part 1: From Bare Metal to Proxmox]({% post_url en/2026-04-12-ad-dfir-lab-part1-proxmox %})*
