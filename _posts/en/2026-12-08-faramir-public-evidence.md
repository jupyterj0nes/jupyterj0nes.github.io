---
layout: post
title: "faramir against public evidence: what it found, what it missed"
short: "faramir on public images: found and missed"
date: 2026-12-08 16:30:00 +0100
category: tools
section: faramir
order: 30
lang: en
ref: tool-faramir-public-evidence
tags: [faramir, persistence, hunt, validation, szechuan-sauce, wannacry, linux, dfir]
description: "faramir run over six public images of compromised machines whose answers are published: what the hunt flagged, where it was wrong, and what those runs changed in its rules."
comments: true
image: /assets/images/social/faramir.png
---
A tool that says "look here" has to be tried on evidence whose answer somebody else wrote. So I took six public images and triages of compromised machines, ran faramir on each with no option but the file, and compared what it flagged with the published answers. This is what came out, the misses included.

## The method

One command per evidence, nothing else: no baseline date, no list of known-good entries, one host at a time. That is the hardest way to use it, because the statistical test needs several hosts or a date and is off, so everything depends on the rules and on the clean references built in.

```
faramir -f 20200918_0347_CDrive.E01 -o dc01.csv
```

"Flagged" below means the two states that ask for your eyes: `significant` and `candidate`.

## The first run was humbling

On [The Stolen Szechuan Sauce](https://dfirmadness.com/the-stolen-szechuan-sauce/), the case DFIR Madness publishes with its answers, the attacker installs a service, `coreupdater`, whose program is `C:\Windows\System32\coreupdater.exe`. faramir listed it. And next to it wrote `habitual`: "stock Windows folder".

It was a rule of mine and it was wrong. I had reasoned that a service in System32 is the system's. But whoever installs a service is an administrator, and an administrator writes in System32. The folder says nothing.

What does say something is the name. Windows does not ship a `coreupdater.exe`. So faramir now carries the names of the programs, libraries and drivers of clean installs of Windows 8 to 11 and Server 2012 R2 to 2025: 12,115 names, taken from the file listings Andrew Rathbun publishes as [VanillaWindowsReference](https://github.com/AndrewRathbun/VanillaWindowsReference). The folder of the system vouches for a file Windows ships under that name, and for nothing else.

## What it finds now

| Public evidence | Rows | Flagged | Of the intrusion |
|---|---|---|---|
| The Stolen Szechuan Sauce, domain controller (Server 2012 R2) | 797 | 6 | 5 |
| The same case, the desktop (Windows 10) | 1,506 | 7 | 3 |
| [KAPE triage of a host with WannaCry](https://github.com/cado-security/kape-wannacry) (Cado Security) | 1,182 | 6 | 1 |
| [Compromised HDFS cluster](https://github.com/ashemery/LinuxForensics) (Ali Hadi), the master, Ubuntu 16.04 | 1,346 | 10 | 2 |
| [Compromised web server](https://github.com/ashemery/LinuxForensics) (Ali Hadi), Ubuntu 14.04 | 340 | 14 | 0 |
| [SysInternals case](https://archive.org/details/sysinternals-case) (Ali Hadi), Windows 10 | 1,434 | 21 | 1 |

On the domain controller, six rows out of 797:

- The Run value that starts a hidden PowerShell which reads its payload from another registry key. `significant`, 96 points.
- Three services of the form `cmd.exe /c echo pmhrio > \\.\pipe\pmhrio`. That is Meterpreter's `getsystem`: it installs a service to become SYSTEM and deletes it at once. They are not in the list of services any more. faramir takes them from the event log and from a deleted key of the SYSTEM hive. `significant`, 53 each.
- `coreupdater.exe`, now a `candidate`: in a system folder under a name Windows does not ship.
- The sixth is not the attacker's: it is the driver of the imaging tool, a service that runs from `Temp`. True, and harmless, and I would rather see it.

This is that domain controller in the window, with the six evidences in one case. With several hosts the statistical test is on and the scores move a little (the Run value has 99 here, and more rows are candidates), but the top of each tile is the same list:

[![The domain controller of The Stolen Szechuan Sauce in faramir's explorer: the three named-pipe services and coreupdater.exe at the top of the services tile, the hidden PowerShell at the top of the Run keys](/assets/images/faramir/explorer-host.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/faramir/explorer-host.webp)

The named-pipe services, with the rules that spoke:

{% include clip.html tool="faramir" name="s404-services" %}

The Run value that starts the hidden PowerShell:

{% include clip.html tool="faramir" name="s405-run-key" %}

And `coreupdater`, searched for in the table: the same service on the two machines, fifteen minutes apart.

{% include clip.html tool="faramir" name="s503-search" %}

How to get to those screens from the evidence is in [the window, step by step](/en/tools/faramir-window/).

From the two machines' registry hives alone, without the disk, everything flagged is the intrusion's: four rows on the controller, two on the desktop.

On the WannaCry triage the Run value of `tasksche.exe`, in a folder on the desktop, is the first row by score. On the HDFS master the unit `cluster.service`, which keeps a PHP web shell running with `/usr/bin/env php`, is a candidate, and so is the swap file the editor left when the unit was written: deleted, and still in the ext4 journal with its date.

On the SysInternals case the service the fake tool installs, `c:\Windows\vmtoolsIO.exe`, is a candidate for the same reason as `coreupdater.exe`. It comes with twenty rows that are not the intruder's: somebody removed the virtual machine's tools from that machine, and what a removed product leaves is gone and unvouched. The first run gave 61, five of them `significant`; most were the records Windows Installer keeps of each file of a product, which name a file and start nothing.

## What it misses

The web server is a miss. The intruder came back through accounts: a new user, and a shell and `sudo` for the `mail` account. faramir does not list accounts on Linux, apart from those with UID 0. What it shows is a trace of it: `/etc/passwd` was written again twice on the day of the intrusion, and the journal still has both versions. That is a lead, not a finding, and I count it as zero.

There is a second limit worth saying. A name is a name: a program called `svchost.exe` placed in System32 passes, as it passes anything that does not read the file itself.

And six evidences are few. Three of the rules that fire in that table were written after seeing these cases. The table says faramir finds these; it does not say how often it will find the next one.

## What the runs changed

Besides the name list, each of these came from a row that was wrong:

- Rules that read the same fact count once. A script run as SYSTEM from `AppData` fired three rules, all of them true because of the folder, and their points added to 66. It is one piece of evidence: 33.
- A firewall rule, a sentence that mentions `dnscmd.exe`, the way to uninstall a product: values that name a file and run nothing were coming out as deleted persistence. On the desktop's hives the candidates went from 63 to one.
- The copies of per-user services that Windows 10 deletes at every logoff, the files `dpkg` leaves while it installs, OneDrive's entries in every profile: said, and no longer flagged.
- `sh -ec` on Linux was read as PowerShell's encoded command.
- Both Linux images were not read at all at first: an ext4 journal of an older kind that had not been replayed. They are read now as they are on disk.

The weights were measured again on the clean reference machines with the rules of today, and the whole method, with its sources, is in [the hunting page](https://github.com/jupyterj0nes/faramir/blob/main/docs/hunting.md).

Thanks to DFIR Madness, Ali Hadi, Cado Security and Andrew Rathbun for publishing evidence and references anyone can check a tool against.
