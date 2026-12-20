---
layout: post
title: "BAM and DAM: last execution per user in the SYSTEM hive"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 50
lang: en
ref: windows-bam-dam
tags: [windows, bam, execution, artifacts]
description: "Reference page for BAM and DAM: the registry keys by Windows 10 build, the content of each value, the meaning of the timestamp and how to turn the SID into a user."
comments: true
---

BAM (Background Activity Moderator) and DAM (Desktop Activity Moderator) are two Windows services that control the activity of applications. To do it they keep, per user, the list of programs that ran and the time of the last run. The question they answer is: **which executable did this user run, from which full path, and when was the last time?**

## Where it lives

In the SYSTEM hive (`C:\Windows\System32\config\SYSTEM`), from Windows 10 version 1709:

| Windows 10 build | Key |
|------------------|-----|
| 1809 and later, Windows 11 | `HKLM\SYSTEM\CurrentControlSet\Services\bam\State\UserSettings\<SID>` |
| 1709 and 1803 | `HKLM\SYSTEM\CurrentControlSet\Services\bam\UserSettings\<SID>` |

DAM uses the same structure under `Services\dam\...`.

In an offline hive, replace `CurrentControlSet` with the active control set (`ControlSet001` in most cases; the `Select` key says which one).

There is one subkey per user, named with the user's **SID**. The data is in the hive of the host, not in the hive of the user: it survives if the user's profile is deleted.

## What it records

Each value inside a `<SID>` key is one program:

| Part | Content |
|------|---------|
| Value name | The program. For a classic executable, the full path in device form: `\Device\HarddiskVolume3\Users\alice\Downloads\update.exe`. For a packaged app, the package family name |
| Value data | Binary. The first 8 bytes are a FILETIME in UTC: the **last run** of that program by that user |
| Key name | SID of the user |

Two values in each key are not programs: `Version` and `SequenceNumber`.

The path uses the volume device (`\Device\HarddiskVolumeN`) instead of a drive letter. To know which letter it was, match the volume number with the volumes of the host.

There is one value per program and user. A new run overwrites the time. BAM has no run count and no history of earlier runs.

## What you can state and what you cannot

You can state:

- The program at that full path ran under the account with that SID. BAM records processes that ran; a row is evidence of execution.
- The time of the last run known to BAM, in UTC.
- The account, also for system accounts: `S-1-5-18` is SYSTEM, `S-1-5-19` LOCAL SERVICE, `S-1-5-20` NETWORK SERVICE.

You cannot state:

- How many times it ran, or when it ran before the last time.
- The command line, the parent process or the hash.
- That a program not listed did not run. BAM does not keep every process, and Windows removes old entries. Absence proves nothing.

What affects it:

- The keys are in the SYSTEM hive. Editing them needs administrator rights, and an attacker with those rights can delete values.
- A deleted value can remain in a freed cell of the hive and in the transaction logs (`SYSTEM.LOG1`, `SYSTEM.LOG2`). Collect them with the hive.
- Volume Shadow Copies hold earlier states of the key, with earlier "last run" times of the same programs.

## Worked example

Two rows as caarea writes them (invented values):

```csv
"2026-11-03T09:12:50.412775Z","WS01","registry:bam",0,"live","S-1-5-21-1111111111-2222222222-3333333333-1001","","\Device\HarddiskVolume3\Users\alice\Downloads\update.exe","","S-1-5-21-1111111111-2222222222-3333333333-1001","",0,"Key: ControlSet001\Services\bam\State\UserSettings\S-1-5-21-1111111111-2222222222-3333333333-1001","Windows/System32/config/SYSTEM",,,,,
"2026-11-03T09:13:02.088120Z","WS01","registry:bam",0,"live","NT AUTHORITY\SYSTEM","","\Device\HarddiskVolume3\Windows\Temp\svc_update.exe","","NT AUTHORITY\SYSTEM","",0,"Key: ControlSet001\Services\bam\State\UserSettings\S-1-5-18","Windows/System32/config/SYSTEM",,,,,
```

How to read them:

- First row. `update.exe` in alice's Downloads folder ran at 09:12:50 UTC under the account whose SID ends in `-1001`. The user columns hold the SID. To get the name, look up the SID in the SOFTWARE hive: `Microsoft\Windows NT\CurrentVersion\ProfileList\<SID>`, value `ProfileImagePath` (`C:\Users\alice`).
- Second row. Twelve seconds later, `svc_update.exe` ran from `C:\Windows\Temp` as SYSTEM. An executable in a temporary folder running as SYSTEM right after a user ran a downloaded file is a sequence to investigate: look for a service install (7045) or a scheduled task between both times.
- `commandline` holds the registry key the row came from. It tells you whether it was `bam` or `dam`, and the layout (`State\UserSettings` or `UserSettings`).
- `parentprocessname` is empty: BAM does not record who started the process.

If the same path appears in UserAssist at 09:12:51, both artifacts describe the same start: UserAssist says it was started from Explorer, BAM gives the full device path.

## How caarea reads it

[caarea](/en/tools/caarea-execution/) opens the SYSTEM hive, replays its transaction logs, finds the current control set and reads the four possible locations (`bam` and `dam`, with and without `State`). It writes one row per value whose data starts with a valid FILETIME. The `artifact` value is `registry:bam` or `registry:dam`.

The well-known SIDs are written with their name (`NT AUTHORITY\SYSTEM`). Other SIDs are written as they are when the hive does not hold the profile that matches them.

Values recovered from freed cells of the hive carry the `deleted` state, so you can filter them with the `state` column.

```bash
caarea -d <folder> -o timeline.csv
```

## Quick reference

| Item | Value |
|------|-------|
| Hive | `C:\Windows\System32\config\SYSTEM` |
| Key (1809+) | `ControlSet00N\Services\bam\State\UserSettings\<SID>` |
| Key (1709, 1803) | `ControlSet00N\Services\bam\UserSettings\<SID>` |
| DAM | Same structure under `Services\dam` |
| Available from | Windows 10 version 1709 |
| Value name | Full path of the executable (`\Device\HarddiskVolumeN\...`) |
| Timestamp | First 8 bytes of the data: FILETIME, UTC, last run |
| Proves execution | Yes |
| User | SID in the key name |
| caarea `artifact` | `registry:bam`, `registry:dam` |
