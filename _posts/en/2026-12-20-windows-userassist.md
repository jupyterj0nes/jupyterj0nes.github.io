---
layout: post
title: "UserAssist: programs a user started from the desktop"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 40
lang: en
ref: windows-userassist
tags: [windows, userassist, execution, artifacts]
description: "Reference page for UserAssist: the registry key, the ROT13 names, the run count, the focus time and the last run time, and what a row lets you state."
comments: true
---

UserAssist is a registry key where Explorer counts the programs and shortcuts that a user starts from the graphical shell. The question it answers is: **which programs did this user start by hand from the desktop, how many times, and when was the last time?**

## Where it lives

In the hive of each user, `C:\Users\<user>\NTUSER.DAT`:

```
Software\Microsoft\Windows\CurrentVersion\Explorer\UserAssist\{GUID}\Count
```

There are several `{GUID}` subkeys. On Windows 7 and later the two that matter are:

| GUID | Content |
|------|---------|
| `{CEBFF5CD-ACE2-4F4F-9178-9926F41749EA}` | Executable files that were started |
| `{F4E57C4B-2036-45F0-A9AB-443BCFE33D9F}` | Shortcuts (`.lnk`) that were used to start a program |

Each value under `Count` is one program or shortcut. The value name is the path, encoded with **ROT13**: each letter is replaced by the letter 13 places further in the alphabet; digits and symbols stay the same. Example: `P:\Hfref\nyvpr\Qbjaybnqf\hcqngr.rkr` decodes to `C:\Users\alice\Downloads\update.exe`.

Paths inside system folders start with a known-folder GUID instead of a drive letter. `{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\cmd.exe` is `cmd.exe` in the `System32` folder.

The format was documented publicly by Didier Stevens.

## What it records

The value data is a binary record. On Windows 7 and later it has 72 bytes:

| Offset | Size | Field | Meaning |
|--------|------|-------|---------|
| 4 | 4 | Run count | Times the program was started from the shell |
| 8 | 4 | Focus count | Times its window received the focus |
| 12 | 4 | Focus time | Total time with the focus, in milliseconds |
| 60 | 8 | Last run | FILETIME, UTC, of the last start |

On Windows XP the record has 16 bytes: the run count at offset 4 (it starts at 5, so subtract 5) and the last run at offset 8. It has no focus fields.

There is one record per program. Only the **last** run time is kept; the earlier ones are overwritten.

## What you can state and what you cannot

You can state:

- The user who owns the hive started that program through Explorer: a double click, the Start menu, the taskbar, a shortcut on the desktop. This is execution with a user in front of the screen, or in an interactive session such as RDP.
- The time of the last start, in UTC.
- How many times it was started this way, and how long its window had the focus.

You cannot state:

- That a program **not** listed did not run. Programs started from `cmd.exe`, PowerShell, a service, a scheduled task or a remote execution tool do not pass through Explorer and leave no entry.
- The times of the runs before the last one.
- The command-line arguments.

What affects it:

- The key belongs to the user. Any process running as that user can delete or edit the values.
- The data is in `NTUSER.DAT`. If the profile is deleted, the artifact goes with it. Look for copies of the hive in Volume Shadow Copies.
- Some values have a count and no last run time. They give no point in time.

## Worked example

Three rows as caarea writes them (invented values):

```csv
"2026-11-03T09:12:51.337000Z","WS01","registry:userassist",0,"live","alice","","C:\Users\alice\Downloads\update.exe","explorer.exe","alice","",0,"RunCount: 1, FocusCount: Some(0), FocusMs: Some(0)","Users/alice/NTUSER.DAT",,,,,
"2026-11-03T09:13:20.904000Z","WS01","registry:userassist",0,"live","alice","","{System}\cmd.exe","explorer.exe","alice","",0,"RunCount: 14, FocusCount: Some(22), FocusMs: Some(483120)","Users/alice/NTUSER.DAT",,,,,
"2026-11-03T09:13:20.904000Z","WS01","registry:userassist",0,"live","alice","","{User Pinned}\TaskBar\Command Prompt.lnk","explorer.exe","alice","",0,"RunCount: 9, FocusCount: Some(0), FocusMs: Some(0)","Users/alice/NTUSER.DAT",,,,,
```

How to read them:

- First row. alice started `update.exe` from her Downloads folder at 09:12:51 UTC. `RunCount: 1` means this was the only time. A focus time of 0 means Windows counted no time with its window in the foreground. For a file that was just downloaded, this is a row to follow up.
- Second row. `cmd.exe` in `System32` was started 14 times by alice from the shell; the last time was 09:13:20. Its windows had the focus 22 times, for 483,120 ms in total (about 8 minutes). The 13 earlier runs have no time here.
- Third row. The same moment, seen from the shortcut: alice clicked the Command Prompt shortcut pinned to the taskbar. The executable and the shortcut are counted in separate values, so the same click produces two rows.
- `parentprocessname` is always `explorer.exe`: that is the component that recorded the start.

## How caarea reads it

[caarea](/en/tools/caarea-execution/) opens every `NTUSER.DAT`, replays its transaction logs, walks all the `{GUID}\Count` keys, decodes the ROT13 names and reads the 72-byte and the 16-byte records. It writes one row per value that has a last run time, with `artifact` = `registry:userassist`. Values without a last run time are not written.

Known-folder GUIDs at the start of a path are replaced by their name between braces: `{System}`, `{SystemX86}`, `{ProgramFiles}`, `{ProgramFilesX86}`, `{ProgramFilesX64}`, `{Windows}`, `{User Pinned}`, `{Common Programs}`, `{Programs}`. A GUID that is not in that list is left as it is.

The user comes from the location of the hive (`Users\<name>\NTUSER.DAT`) or from its file name (`<name>_NTUSER.DAT`).

```bash
caarea -d <folder> -o timeline.csv
```

## Quick reference

| Item | Value |
|------|-------|
| Hive | `C:\Users\<user>\NTUSER.DAT` |
| Key | `Software\Microsoft\Windows\CurrentVersion\Explorer\UserAssist\{GUID}\Count` |
| Value names | ROT13 |
| Timestamp | Last start from the shell, FILETIME, UTC |
| Counters | Run count, focus count, focus time (ms) |
| Proves execution | Yes, started by that user through Explorer |
| Does not see | Command line, services, tasks, remote execution |
| caarea `artifact` | `registry:userassist` |
