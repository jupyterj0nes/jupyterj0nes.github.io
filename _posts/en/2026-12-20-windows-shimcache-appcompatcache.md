---
layout: post
title: "ShimCache (AppCompatCache): what a row proves and what it does not"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 20
lang: en
ref: windows-shimcache-appcompatcache
tags: [windows, shimcache, execution, artifacts]
description: "Reference page for ShimCache / AppCompatCache: where it is stored, what each entry holds, why a row on Windows 10 does not prove execution, and how to read the order of the entries."
comments: true
---

ShimCache is the Application Compatibility Cache of Windows. The system checks whether a file needs a compatibility fix (a shim) and keeps the result in a list. The question it answers is: **was this file, at this path, present on the host and seen by Windows?** On older versions it also says whether the file was executed.

## Where it lives

It is one binary value in the SYSTEM hive (`C:\Windows\System32\config\SYSTEM`):

| Windows | Key | Value |
|---------|-----|-------|
| Vista and later | `HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\AppCompatCache` | `AppCompatCache` |
| XP | `HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\AppCompatibility` | `AppCompatCache` |

In an offline hive there is no `CurrentControlSet`. The active set is `ControlSet001` or `ControlSet002`; the `Select` key says which one.

The list is kept in kernel memory while the system runs. Windows writes it to the registry **at shutdown or restart**. The hive on disk therefore holds the list as it was at the last clean shutdown. Entries added since the last boot are not in a disk image of a host that was powered off abruptly.

The layout of the value changes with the Windows version (XP, Vista / 2008, 7 / 2008 R2, 8.0, 8.1 / 2012 R2, 10 / 11). The public reference is Mandiant's paper "Leveraging the Application Compatibility Cache in Forensic Investigations" (Andrew Davis).

## What it records

| Field | Meaning |
|-------|---------|
| Path | Full path of the file, as Windows wrote it (`C:\...`, `\??\C:\...`, `SYSVOL\...`) |
| Last modified | The **last modification time of the file** on disk (`$STANDARD_INFORMATION`), in UTC. It is not the time of execution |
| Position | Place in the list. Position 0 is the entry added or updated most recently |
| Executed flag | Vista to 8.1 only: a flag that says whether the file was executed. Windows 10 and later do not store it |

The list holds up to 1,024 entries on Windows 7 and later (96 on XP). When it is full, the oldest entries leave.

There is **no execution time** in ShimCache. The only time in an entry belongs to the file, not to the event.

## What you can state and what you cannot

You can state:

- The file existed at that path on that host. This holds even if the file has since been deleted.
- The modification time the file had when the entry was made. Compare it with the `$MFT`: a difference points to a file replaced or timestomped later.
- On Vista to 8.1, with the flag set: the file was executed.
- The relative order. An entry at position 40 was added or updated before the entry at position 10.

You cannot state:

- **On Windows 10 and later, that the file was executed.** Windows adds an entry when it evaluates the file for compatibility. That happens when the file runs, and it also happens in other cases, for example when Explorer shows the folder that contains the executable. A row proves presence, not execution.
- When it was executed. Use another artifact for the time (Prefetch, BAM, event 4688).
- Who executed it. The cache is per host, not per user.

What affects it:

- A crash or a forced power-off loses the entries since the last boot.
- A renamed or moved file gets a new entry under the new path; the old entry stays.
- Timestomping changes the modification time that later entries will show.

To use the order, find an entry whose time you know from another source. Entries at lower positions were added after it; entries at higher positions were added before it.

## Worked example

Two rows as caarea writes them, from a Windows 10 host and from a Windows 7 host:

```csv
"2026-10-30T11:02:17.000000Z","WS01","registry:shimcache",0,"live","N/A","","C:\Users\alice\AppData\Local\Temp\update.exe","","SYSTEM","",0,"Position: 3, Executed: Unknown/NotRecorded","Windows/System32/config/SYSTEM",,,,,
"2009-07-14T01:14:18.570000Z","WS02","registry:shimcache",0,"live","N/A","","\??\C:\Windows\system32\DrvInst.exe","","SYSTEM","",0,"Position: 278, Executed: True","Windows/System32/config/SYSTEM",,,,,
```

How to read them:

- First row. `update.exe` was in alice's Temp folder on WS01. The timestamp `2026-10-30T11:02:17` is the modification time of the file. **The row sits at that point of the timeline, not at the moment of execution.** `Executed: Unknown/NotRecorded` means the Windows 10 layout has no flag. Position 3 says it is among the most recent entries before the last shutdown.
- Second row. Windows 7 layout. `Executed: True` means the flag is set: the file ran. The time is still the modification time of `DrvInst.exe`.
- `subject_username` is always `SYSTEM` and `target_username` is `N/A`: the artifact does not know the user.

## How caarea reads it

[caarea](/en/tools/caarea-execution/) opens the SYSTEM hive, replays its transaction logs (`.LOG1`, `.LOG2`), finds the current control set and decodes the `AppCompatCache` value of the `AppCompatCache` key. It writes one row per entry with `artifact` = `registry:shimcache`. The position and the flag go in `commandline`. Entries with no modification time are not written.

```bash
caarea -d <folder> -o timeline.csv
```

Sort the ShimCache rows by the number in `Position`, not by `timestamp`, when you want the order of insertion.

## Quick reference

| Item | Value |
|------|-------|
| Hive | `C:\Windows\System32\config\SYSTEM` |
| Key | `ControlSet00N\Control\Session Manager\AppCompatCache`, value `AppCompatCache` |
| Timestamp | Last modification time of the file, UTC |
| Proves execution | Vista to 8.1 with the flag: yes. Windows 10 and later: no |
| Order | Position 0 = most recent |
| Written to disk | At shutdown or restart |
| Capacity | 1,024 entries (Windows 7 and later), 96 (XP) |
| User | Not recorded |
| caarea `artifact` | `registry:shimcache` |
