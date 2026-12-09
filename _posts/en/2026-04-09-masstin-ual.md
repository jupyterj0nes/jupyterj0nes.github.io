---
layout: post
title: "Masstin UAL: Server Access Logging that Survives Event Log Clearing"
date: 2026-04-09 14:00:00 +0100
category: tools
section: lateral-windows
order: 60
lang: en
ref: tool-masstin-ual
tags: [masstin, ual, user-access-logging, forensics, dfir, lateral-movement, ese, tools]
description: "How masstin parses Windows Server User Access Logging (UAL/SUM) databases to recover 3 years of server access history, even when event logs have been cleared."
comments: true
---

## The problem

[![The rows that come out of the lab server's UAL: who accessed the file server, from which address and how many times. They come from no event log.](/assets/images/artifacts/tl-ual.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/artifacts/tl-ual.webp)

<p class="video-cap">The rows that come out of the lab server's UAL: who accessed the file server, from which address and how many times. They come from no event log.</p>

You collect forensic evidence from a Domain Controller. It is a busy server and the Security event log has been rolling over every few hours, or worse, the attacker cleared it. You need to know who accessed that server, from which IP and when, and the event logs can no longer tell you. That information is still in **User Access Logging (UAL)**.

## What UAL is

User Access Logging is a Windows Server feature (2012, 2012 R2, 2016, 2019, 2022) that silently records every client access, by role and by service. It stores:

- The username (domain\user)
- The source IP address
- The first seen and last seen timestamps
- The access count
- The server role that was accessed (File Server/SMB, Remote Access/RDP, DHCP, AD DS, Web Server, etc.)

Its advantage over the event logs is that it retains data for up to 3 years and is stored apart from them, in ESE databases. Attackers who clear event logs rarely know about UAL.

### Where it lives

```
C:\Windows\System32\LogFiles\Sum\
├── Current.mdb              # Active year (updated every 24h)
├── {GUID}.mdb               # Current year snapshot
├── {GUID}.mdb               # Previous year
├── {GUID}.mdb               # Two years ago
└── SystemIdentity.mdb       # Server metadata + role mappings
```

The format is **ESE (Extensible Storage Engine)**, the same database engine used by Active Directory and Exchange.

---

## How masstin parses UAL

Masstin uses [libesedb](https://github.com/libyal/libesedb) (Joachim Metz's forensic ESE library, same author as libvshadow) to read UAL databases directly. That includes *dirty* databases, the ones that were in use when the image was captured: they need no repair and no esentutl.

### What masstin extracts

Each UAL record keeps two dates, the first access and the most recent one, and masstin writes one row for each. That is why `time_created` appears twice in the table.

From the CLIENTS table in each `.mdb` file it takes these fields:

| UAL Field | Masstin Column | Description |
|-----------|---------------|-------------|
| `LastAccess` | `time_created` | Timestamp of most recent access |
| `InsertDate` | `time_created` | Timestamp of first access (second entry) |
| `AuthenticatedUserName` | `target_user_name` + `target_domain_name` | Split at `\` |
| `Address` | `src_ip` | IPv4, IPv6, or localhost (binary → readable) |
| Role (via `RoleGuid`) | `event_id` | Mapped to protocol: SMB, RDP, HTTP, LDAP, etc. |
| Server hostname | `dst_computer` | From `SystemIdentity.mdb` → `SYSTEM_IDENTITY` table |
| `TotalAccesses` | `detail` | Included as access count |

Those two entries per record, one for the first access (`InsertDate`) and one for the most recent (`LastAccess`), give you two anchor points in your timeline.

### Role to protocol mapping

| UAL Role | Masstin `event_id` | What it means |
|----------|-------------------|---------------|
| File Server | `SMB` | SMB file share access, named pipes (PsExec, sc.exe) |
| Remote Access | `RDP` | Remote Desktop connections |
| Web Server | `HTTP` | IIS web server access |
| FTP Server | `HTTP` | FTP connections. masstin groups them with the web ones under `HTTP`; the exact role stays in the `detail` column |
| Active Directory Domain Services | `LDAP` | AD authentication and queries |
| Active Directory Certificate Services | `CERT` | Certificate enrollment |
| DHCP Server | `DHCP` | DHCP lease requests |
| DNS Server | `DNS` | DNS queries |
| Print and Document Services | `PRINT` | Print server access |
| Other roles | `UAL` | Generic UAL access |

---

## Usage

### Automatic detection

When masstin scans a directory tree (with `-d`), it looks on its own for UAL databases in `Windows\System32\LogFiles\Sum\` and any subdirectory containing `.mdb` files:

```bash
# Point at an evidence root — masstin finds EVTX + UAL automatically
masstin -a parse -d /evidence/C_drive/ -o timeline.csv

# Point directly at the Sum folder
masstin -a parse -d /evidence/Windows/System32/LogFiles/Sum/ -o timeline.csv
```

### Direct file input

You can also pass individual `.mdb` files with `-f`:

```bash
masstin -a parse -f Current.mdb -f SystemIdentity.mdb -o timeline.csv
```

> When you use `-f`, always include `SystemIdentity.mdb`: it contains the role name mappings and the server hostname.

### From forensic images

When `parse` reads a disk image, it pulls the UAL databases out of the NTFS filesystem alongside the EVTX files, without being asked:

```bash
masstin -a parse -f DC01.e01 -o timeline.csv
```

That command extracts EVTX and UAL from the live volume and from all VSS snapshots.

### From mounted volumes

```bash
masstin -a parse -d D: -o timeline.csv
```

---

## Forensic analysis with UAL

### When event logs are gone

UAL is the fallback when Security.evtx has rolled over or been cleared. If the attacker used PsExec, mounted file shares or accessed services over SMB, the File Server role will have recorded it, with the source IP, the username and timestamps going back years.

### Frequency analysis

UAL records the total number of accesses for each combination of username, IP and role, per year. A user with `TotalAccesses: 2` on a Domain Controller where admins typically show thousands of accesses is suspicious. If the timestamps also fall around the incident timeframe, that is strong evidence of lateral movement.

In the CSV that number goes in the `detail` column, next to the role. Two accesses to the File Server role read like this: `UAL: File Server (2x)`.

### Correlating with other artifacts

In the masstin timeline, UAL entries sit alongside EVTX events, Linux logs and EDR data. If you see a `SMB` UAL entry from an IP that also appears in Security.evtx 4624 Type 3 logons, you have corroboration. And if the EVTX is gone but the UAL record remains, you still have the evidence of the access.

### Working backwards to patient zero

If you know a compromised username, search for it in the UAL timeline of every server. The source IP addresses tell you which machines the attacker used as stepping stones, and following them backward through the timeline leads to the beachhead host.

---

## Technical details

This section explains how masstin works inside. You do not need it to use UAL in an investigation: you can skip it.

### ESE database handling

Masstin uses `libesedb` (through Rust FFI bindings) to read ESE databases. It is the same C library that forensic tools like `esedbexport` use, and it is maintained by Joachim Metz (author of libvshadow, libewf and many other forensic libraries).

ESE databases captured from running systems are typically in a "dirty shutdown" state. Unlike tools that require `esentutl.exe /p` to repair them first, libesedb is a forensic library and reads dirty databases as they are, with no repair step.

### Deduplication

When several `.mdb` files contain the same record (for example `Current.mdb` and the yearly `{GUID}.mdb` snapshot), the deduplication masstin does with Polars removes the duplicates, the same as it does for EVTX events from the live volume and the VSS snapshots.

### Timestamp format

UAL stores timestamps as Windows FILETIME values (64-bit, 100-nanosecond intervals since 1601-01-01). Masstin converts them to the `YYYY-MM-DD HH:MM:SS` format in UTC, the same one every other timeline entry uses.

---

## Comparison with other UAL tools

| Feature | SumECmd | KStrike | masstin |
|---------|:---:|:---:|:---:|
| Parse CLIENTS table | Yes | Yes | Yes |
| Parse SystemIdentity | Yes | Yes | Yes |
| Map RoleGuid to names | Yes | Yes | Yes |
| Handle dirty databases | No (needs esentutl) | No (needs esentutl) | Yes (native) |
| Merge with EVTX timeline | No | No | Yes |
| Extract from E01 images | No | No | Yes |
| Extract from VSS snapshots | No | No | Yes |
| Extract from mounted volumes | No | No | Yes |
| Graph database visualization | No | No | Yes |
| Cross-platform | Windows only (.NET) | Python | Windows/Linux/macOS |

---

## References

- [Microsoft: Get Started with User Access Logging](https://learn.microsoft.com/en-us/windows-server/administration/user-access-logging/get-started-with-user-access-logging)
- [CrowdStrike: User Access Logging Overview](https://www.crowdstrike.com/en-us/blog/user-access-logging-ual-overview/)
- [The DFIR Spot: Investigating Server Access with UAL](https://www.thedfirspot.com/post/sum-ual-investigating-server-access-with-user-access-logging)
- [SumECmd by Eric Zimmerman](https://github.com/EricZimmerman/Sum)
- [KStrike by Brian Moran](https://github.com/brimorlabs/KStrike)
- [libesedb by Joachim Metz](https://github.com/libyal/libesedb)
