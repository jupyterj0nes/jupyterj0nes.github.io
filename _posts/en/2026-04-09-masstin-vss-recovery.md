---
layout: post
title: "Forensic Image Analysis: Cross-OS Auto-Detection and VSS Recovery with Masstin"
date: 2026-04-09 01:00:00 +0100
category: tools
section: masstin-read
order: 20
lang: en
ref: tool-masstin-vss-recovery
tags: [masstin, vss, shadow-copy, forensics, dfir, evtx, tools]
description: "Masstin's parse auto-detects OS per partition (NTFS/ext4), extracts Windows EVTX+UAL+VSS and Linux logs from forensic images, and merges everything into a single timeline."
comments: true
image: /assets/images/social/masstin.png
---

## What masstin does with a forensic image

In a ransomware incident you receive a folder full of forensic images: Windows domain controllers, Linux web servers, file servers, all mixed together. The usual route is to identify the OS of each one, mount it, run one set of tools if it is Windows and another if it is Linux, and then merge the results by hand.

Masstin's `parse` does all of that in one command. It detects the operating system of every partition inside every image and applies the parser that goes with it:

- On an NTFS partition it extracts EVTX and UAL from the live volume, recovers deleted logs from the VSS snapshots and deduplicates.
- On an ext4 partition it extracts auth.log, secure, messages, audit.log, wtmp, btmp, lastlog and the systemd-journald binary logs (`/var/log/journal/<machine-id>/*.journal[~]`, which you need on SSSD + Active Directory hosts), and infers the hostname and the year.

All results end up merged into a single chronological CSV, with Windows RDP logons next to Linux SSH sessions.

Two terms before going on:

- **VSS snapshot** (Volume Shadow Copy): a copy Windows keeps of the state of a volume at a given moment, for restore points and backups. Whatever was deleted after the snapshot was taken is still inside it. That is why logs the attacker cleared can be recovered from there.
- **Live volume**: the disk as it was when the image was taken, without looking at the snapshots.

```bash
# Single image — OS auto-detected
masstin -a parse -f HRServer_Disk0.e01 -o timeline.csv

# Mixed Windows + Linux images — single merged timeline
masstin -a parse -f DC01.e01 -f ubuntu-web.vmdk -o incident.csv

# Point at evidence folder — finds all images, any OS
masstin -a parse -d /evidence/all_machines/ -o full_timeline.csv
```

For each image, masstin:

1. Opens the forensic image (E01, dd/raw, VMDK or VHD/VHDX).
2. Finds all partitions on its own (GPT and MBR).
3. Identifies the OS of each partition (NTFS signature or ext4 superblock).
4. Extracts the Windows artifacts from NTFS: EVTX and UAL from the live volume.
5. Recovers deleted logs from the VSS snapshots using [vshadow-rs](/en/tools/vshadow-rs/).
6. Extracts the Linux logs from ext4: auth.log, wtmp, audit.log, etc.
7. Parses each source with its native parser.
8. Merges and deduplicates everything into a single timeline.

![masstin output on a forensic image](/assets/images/masstin_cli_parse_image.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

## Example: a 50 GB image with cleared logs

This is the result of processing a 50 GB E01 image of a Windows Server where the attacker had cleared the event logs. The table counts two different things: the "EVTX" and "Total" rows count log files, and the "Events" rows count the records inside those files.

| Metric | Result |
|--------|--------|
| Image size | 50.00 GB |
| NTFS partition | 1 (offset 0x1F500000) |
| VSS snapshots | 1 (created 2018-08-07, 149.9 MB delta) |
| EVTX from live volume | 296 files |
| EVTX from VSS store | 128 files |
| Total | 424 EVTX files |
| Events from live | 6,947 |
| Events recovered from VSS | 34,586 |
| Total unique events | 41,533 |
| Duplicates removed | 1,406 |
| Processing time | ~5 seconds |

The VSS snapshot contained 34,586 events that were no longer on the live volume, among them those of the Security.evtx with the full authentication history that the attacker had cleared.

## Tracking where each event came from

Every event in the output CSV carries a descriptive `log_filename` that tells you exactly where it came from, for Windows and Linux sources alike:

```
HRServer_Disk0.e01:live:Security.evtx                    ← Windows: live volume
HRServer_Disk0.e01:vss_0:Security.evtx                   ← Windows: recovered from VSS snapshot 0
HRServer_Disk0.e01:UAL:Current.mdb                       ← Windows: UAL database
kali-linux.vmdk:partition_0:/var/log/auth.log             ← Linux: auth.log from ext4
ubuntu-server.e01:partition_0:/var/log/wtmp               ← Linux: wtmp login records
```

With that the analyst can tell current evidence from recovered evidence at a glance, and see which operating system each row comes from.

## Several images with mixed operating systems

In large incidents you can point masstin at any combination of Windows and Linux forensic images:

```bash
masstin -a parse \
  -f DC01.e01 \
  -f SRV-FILE.e01 \
  -f linux-web.vmdk \
  -f ubuntu-db.e01 \
  -o full-incident-timeline.csv
```

Each image is processed on its own: its partitions are detected, the OS of each one is identified and the artifacts that go with it are extracted (EVTX, UAL and VSS for Windows; auth.log and wtmp for Linux). Then everything is merged into a single timeline spanning all machines and operating systems.

You can also point it at an evidence folder:

```bash
masstin -a parse -d /evidence/ -o timeline.csv
```

Masstin searches the folder recursively for all E01, VMDK, VHD/VHDX and dd/raw images, detects the OS of each one and produces a single CSV.

## Failed logon details

When masstin encounters a failed logon (Event 4625), the `detail` column shows a human-readable description:

| detail | Meaning |
|--------|---------|
| `Wrong password (0xC000006A)` | Incorrect password |
| `User does not exist (0xC0000064)` | Account not found |
| `Account locked out (0xC0000234)` | Too many failed attempts |
| `Account disabled (0xC0000072)` | Account is disabled |
| `Expired password (0xC0000071)` | Password has expired |

## BitLocker detection

Masstin detects BitLocker-encrypted partitions by reading the Volume Boot Record signature. BitLocker replaces the standard `NTFS    ` signature at VBR offset 3 with `-FVE-FS-`. When it finds one, masstin:

- Shows a warning in yellow with the exact partition offset.
- Skips the encrypted partition, because its artifacts cannot be read without the recovery key.
- Reports the BitLocker count in the partition summary (for example `Partitions: 1 NTFS, 1 BitLocker`).
- If all partitions are encrypted, shows a clear error: `All NTFS partitions are BitLocker-encrypted — recovery key required`

This avoids the confusing situation where thousands of EVTX files are extracted with correct sizes but zero events: the analyst knows why straight away.

## VMDK format support

Reference section. A VMDK is the disk of a VMware virtual machine, and there are several ways of storing it. You do not need to know which one yours is: give masstin the `.vmdk` and it recognises it. Come back here only if an image does not open.

Masstin's own VMDK parser handles all the formats that commonly turn up in forensic evidence:

| Format | Source | How it works |
|--------|--------|-------------|
| Monolithic sparse | VMware Workstation default | Single `.vmdk` with sparse grain tables |
| Split sparse | VMware Workstation (split) | Descriptor `.vmdk` + `-s001.vmdk`, `-s002.vmdk` extents, which masstin assembles by itself |
| Flat (monolithic) | VMware ESXi / vSphere | Descriptor `.vmdk` + `-flat.vmdk` data file |
| streamOptimized | OVA exports, cloud templates, vSphere backups | Grains compressed with zlib, decompressed on the fly with grain caching |

If the data file of a flat VMDK is missing (for example `server-flat.vmdk`), masstin tries the `.filepart` extension on its own (`server-flat.vmdk.filepart`). That case is common when an SFTP transfer was interrupted during evidence collection.

## LVM2 support

LVM is the layer many Linux systems use to split the disk into logical volumes, instead of using the partitions directly. masstin handles it by itself, with nothing for you to do. The detail, in case you need it:

On Linux forensic images that use Logical Volume Management (LVM2), masstin detects the LVM partitions (GPT type GUID or MBR type `0x8E`), reads the LVM metadata and extracts the log files from each logical volume. That covers enterprise Linux servers, which commonly use LVM for disk management.

## Per-image artifact grouping

When several images are processed, the summary groups artifacts by image name, so you can see exactly which image produced lateral movement events:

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

## How it works

This section is for anyone who wants to know what happens inside. You do not need it to use masstin: you can skip it.

Masstin does it all inside its own binary, with no external tools, no mounting and no FUSE:

1. It opens the image: E01 with the `ewf` crate, VMDK with its own parser (sparse, split, flat, streamOptimized) and dd/raw with direct file I/O.
2. It parses the GPT and MBR tables to find all partitions, including LVM2 ones.
3. It checks for the BitLocker signature (`-FVE-FS-`) at VBR offset 3. Encrypted partitions are reported and skipped.
4. It identifies the OS by the NTFS boot sector signature (`NTFS    `) or the ext4 superblock magic (`0xEF53`). Each partition is classified on its own.
5. From NTFS partitions (Windows) it extracts:
   - EVTX from `Windows\System32\winevt\Logs\`
   - UAL databases from `Windows\System32\LogFiles\Sum\`
   - Scheduled Tasks XML from `Windows\System32\Tasks\`
   - NTUSER.DAT from each user profile, for [MountPoints2](/en/artifacts/mountpoints2-lateral-movement/)
   - VSS detection at offset `0x1E00`, block descriptor mapping, snapshot reconstruction via [vshadow-rs](https://github.com/jupyterj0nes/vshadow-rs)
6. From ext4 partitions (Linux) it extracts:
   - auth.log, secure, messages, audit.log from `/var/log/`
   - wtmp, btmp, utmp, lastlog, hostname
   - systemd-journald binary logs from `/var/log/journal/`
   - Year inference from `dpkg.log`, hostname from `/etc/hostname`
7. It parses each group with its own function: Windows artifacts go to `parse_events` and Linux artifacts to `parse_linux`.
8. It merges the two timelines in chronological order and removes the duplicates.

It works on Windows, Linux and macOS, as a single binary with zero dependencies.

---

## Read next

| Topic | Link |
|-------|------|
| Masstin: main page | [masstin](/en/tools/masstin-lateral-movement-rust/) |
| vshadow-rs: VSS parser | [vshadow-rs](/en/tools/vshadow-rs/) |
| CSV format and event classification | [CSV format](/en/tools/masstin-csv-format/) |
| Security.evtx artifacts | [Security.evtx](/en/artifacts/security-evtx-lateral-movement/) |
