---
layout: post
title: "MountPoints2: Lateral Movement Evidence Hidden in the Windows Registry"
date: 2026-04-12 01:00:00 +0100
category: artifacts
section: lateral-windows
order: 50
lang: en
ref: artifact-mountpoints2
tags: [masstin, registry, ntuser, mountpoints2, lateral-movement, dfir, forensics]
description: "The MountPoints2 registry key in NTUSER.DAT says which users connected to which remote shares, even after the event logs are cleared. Masstin extracts and parses these keys from forensic images."
comments: true
---

## What is left when the logs are cleared

An attacker compromises a server, moves laterally over SMB shares and clears the event logs before exfiltrating data. The Security.evtx is empty and the SMBClient logs are gone. In each user's registry hive, though, the **MountPoints2** key has been recording every remote share that was mounted, and it survives log clearing because it is not a log.

## What MountPoints2 is

Every time a Windows user connects to a remote share (`\\SERVER\SHARE`), Windows Explorer records the connection in the user's registry:

```
HKCU\Software\Microsoft\Windows\CurrentVersion\Explorer\MountPoints2
```

`HKCU` is the part of the registry that belongs to each user. On disk it is kept in a file, `Users\<user>\NTUSER.DAT`; each registry file is called a *hive*. On a live system you can see the key with `regedit`. In an image or a triage you have to open that `NTUSER.DAT` with a hive viewer, such as Eric Zimmerman's Registry Explorer.

Each subkey represents a mounted volume or network share. Network shares use `#` instead of `\` in the key name:

| Subkey | Means |
|--------|-------|
| `##DC01#ADMIN$` | `\\DC01\ADMIN$`, the admin share on the domain controller |
| `##192.168.1.22#c$` | `\\192.168.1.22\C$`, the C: drive share by IP |
| `##FILESERVER#Projects` | `\\FILESERVER\Projects`, a file share |
| `##10.0.0.5#IPC$` | `\\10.0.0.5\IPC$`, an IPC connection (often PsExec) |

## Forensic value

Each subkey has a **LastWriteTime**: the last time Windows wrote that key. It usually matches the first time the user mounted that share or one of the following ones, but it is not updated on every access, so read it as "by this date they had already connected", not as "the last time they went in". Together with the NTUSER.DAT location (`Users\<username>\NTUSER.DAT`) it gives you three pieces of information:

| Data | Where it comes from |
|------|---------------------|
| Who: the username | The NTUSER.DAT file path |
| Where to: the remote server and share name | The subkey |
| When: the timestamp | The LastWriteTime |

That makes a direct edge in the lateral movement graph: `user@source_machine → remote_server`.

### Admin shares in MountPoints2

Finding admin shares (`C$`, `ADMIN$`, `IPC$`) in MountPoints2 is a strong indicator of lateral movement. Legitimate users rarely access admin shares, whereas PsExec, CrackMapExec and an attacker moving by hand use them constantly.

## How masstin extracts MountPoints2

When `parse` reads a disk image, masstin does this without being asked:

1. Finds all user profiles in `Users\*\`, on each NTFS partition
2. Extracts NTUSER.DAT from each profile (it skips Default, Public and the system profiles)
3. Parses the registry hive with the `notatin` crate (a Rust library for reading hives), which gives it:
   - Transaction log support (`.LOG1`, `.LOG2`) for dirty or unclean hives. What they are and why they matter is explained further down, in "Dirty hives and transaction logs"
   - Deleted key recovery, for hives the attacker tried to clean up
4. Navigates to MountPoints2 and extracts all `##*` subkeys (network shares)
5. Generates CONNECT events with the source machine, the destination server, the username and the timestamp

```bash
# Automatic — MountPoints2 is extracted alongside EVTX, UAL, VSS, and Tasks
masstin -a parse -f server.e01 -o timeline.csv
```

The summary shows it like this:
```
  Extracted: 424 EVTX + 5 UAL + 10 Tasks + 3 NTUSER.DAT
  => 2 MountPoints2 remote share events found
```

## CSV output

MountPoints2 events appear in the timeline as `CONNECT` events with `event_id = MountPoints2`:

| Column | Value |
|--------|-------|
| `time_created` | LastWriteTime of the registry subkey |
| `dst_computer` | Remote server, by name or by address (e.g. `DC01`, `74.118.139.11`) |
| `event_type` | `CONNECT` |
| `event_id` | `MountPoints2` |
| `target_user_name` | User who connected (from the NTUSER.DAT path) |
| `src_computer` | Machine the registry came from: the source of the connection |
| `src_ip` | Empty. The registry does not keep the source machine's address |
| `detail` | Full UNC path (e.g., `MountPoints2: \\74.118.139.11\M4Projects`) |
| `log_filename` | Source file (e.g., `HRServer.e01:live:mpowers_NTUSER.DAT`) |

## An example from the DEFCON DFIR CTF 2018

This is what comes out of processing the DEFCON DFIR CTF 2018 images with masstin:

| When | Destination (`dst_computer`) | User | Source (`src_computer`) | Detail |
|---|---|---|---|---|
| 2018-07-12 21:24:27 | 74.118.139.11 | mpowers | DESKTOP-1N4R894 | `\\74.118.139.11\M4Projects` |
| 2018-07-23 16:00:53 | 74.118.139.11 | mpowers | WIN-29U41M70JCO | `\\74.118.139.11\M4Projects` |

User `mpowers` connected to `\\74.118.139.11\M4Projects` from two different machines. That is evidence of lateral movement that does not appear in any EVTX file: it was found only in the registry.

### In our lab

The user `ryan.devlead` mounted the domain controller's `SYSVOL` share, by its address, on 16 November at 12:08:38 UTC. We copied the registry shortly afterwards, and this is what masstin gets out of it:

[![The lab's MountPoints2 row in masstin's timeline: destination 10.10.0.37, user ryan.devlead, source DEV-DC01 and the SYSVOL share](/assets/images/artifacts/tl-mountpoints.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/artifacts/tl-mountpoints.webp)

<p class="video-cap">The lab's MountPoints2 row, as masstin's viewer shows it.</p>

The time matches the mount to the second. There is also a detail that leads into the next section: when the registry was copied, that key was not yet in `NTUSER.DAT`, only in `NTUSER.DAT.LOG1`. Without replaying that log, this access does not show up.

## Dirty hives and transaction logs

Forensic images often contain dirty registry hives, because the system was not shut down cleanly (common in incident response: pulled the plug, forensic acquisition while running, etc.). Windows does not write every registry change straight into the hive: it first notes it in auxiliary files that sit next to it, the transaction logs (`.LOG1`, `.LOG2`), and moves it into the hive later. A dirty hive is one that was left with pending changes in those files. Read without them, the most recent changes are missing.

Masstin uses the `notatin` library (by Stroz Friedberg), which:

- Detects dirty hives and applies the transaction logs to them
- Recovers deleted registry cells (keys the attacker tried to remove)
- Reads clean and dirty hives the same way, so you do not have to tell them apart

If the forensic image has transaction logs next to the NTUSER.DAT, masstin extracts and applies them.

## Comparison with other lateral movement artifacts

| Artifact | Survives log clearing? | Shows user? | Shows destination? | Shows timestamp? |
|----------|----------------------|-------------|-------------------|-----------------|
| Security.evtx (4624) | No | Yes | Yes | Yes |
| UAL (.mdb) | Yes | Yes | It is the server itself; it keeps the source address | Yes |
| MountPoints2 | Yes | Yes | Server + Share | Yes |
| Scheduled Tasks XML | Yes | Partial | Author machine | Yes |
| VSS (recovered EVTX) | Depends | Yes | Yes | Yes |

What sets MountPoints2 apart is where it lives: in the user's profile, on the source machine, and it also gives the share name (e.g. `C$`, `ADMIN$`, `Projects`). Security.evtx 5140 events name the share too, but they are written on the server and are lost when that log rotates.

---

## Read next

| Topic | Link |
|-------|------|
| Masstin, main page | [masstin](/en/tools/masstin-lateral-movement-rust/) |
| Forensic images and VSS recovery | [Disk images and VSS](/en/tools/masstin-vss-recovery/) |
| CSV format and event classification | [CSV format](/en/tools/masstin-csv-format/) |
| WinRM, WMI and Scheduled Tasks | [WinRM/WMI/Tasks](/en/artifacts/winrm-wmi-schtasks-lateral-movement/) |
| SMB EVTX events | [SMB Events](/en/artifacts/smb-evtx-events/) |
