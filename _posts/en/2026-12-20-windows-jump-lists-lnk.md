---
layout: post
title: "Jump Lists and LNK shortcuts: which application opened which file"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 70
lang: en
ref: windows-jump-lists-lnk
tags: [windows, jumplists, execution, artifacts]
description: "Reference page for Jump Lists (automatic and custom destinations) and LNK shortcuts: where they are, what each one stores, which timestamp means what, and what a row proves."
comments: true
---

A LNK file is a shortcut: a small file that points to a target (a file, a folder, a program) and keeps data about it. A Jump List is the list of recent and pinned items that Windows shows for an application on the taskbar; inside, it is a set of LNK structures. The question they answer is: **which application did this user use to open which file or folder, and when?**

## Where it lives

All of it is in the profile of each user:

| Artifact | Path |
|----------|------|
| Recent shortcuts | `C:\Users\<user>\AppData\Roaming\Microsoft\Windows\Recent\*.lnk` |
| Automatic Jump Lists | `...\Recent\AutomaticDestinations\<AppID>.automaticDestinations-ms` |
| Custom Jump Lists | `...\Recent\CustomDestinations\<AppID>.customDestinations-ms` |

Jump Lists exist from Windows 7. LNK files exist in every version, and also outside `Recent`: the desktop, the Start menu, the Startup folder, or anywhere an attacker leaves one.

The `<AppID>` in the file name is a 16-digit hexadecimal identifier of the application. Windows derives it from the path of the executable, unless the application sets its own identifier. The same program installed in another path has another AppID.
The LNK format is public: Microsoft documents it as MS-SHLLINK (Shell Link Binary File Format).

## What it records

A LNK structure:

| Field | Meaning |
|-------|---------|
| Target path | Local path of the target, or its network path |
| Target times and size | Creation, access and modification times of the **target**, and its size, as they were when the shortcut was written |
| Arguments | Command-line arguments passed to the target |
| Working directory | Folder the target starts in |
| Machine identifier | NetBIOS name of the machine where the shortcut was created (tracker data) |

An **automatic** Jump List is a compound file (OLE). It has one stream per item, each one a LNK structure, and a stream called `DestList` with one record per item:

| `DestList` field | Meaning |
|------------------|---------|
| Entry number | Identifier of the item inside the list |
| Last access time | Last time the application opened that item |
| Access count | Times the item was opened (in the versions of the format that have it) |
| Pinned | Whether the user pinned the item |

A **custom** Jump List is written by the application itself: tasks and items that the application decides to show. It is a sequence of LNK structures with no `DestList`, so its items have no time of their own.

Which timestamp means what:

- `DestList` last access: when the application last opened the item. This is the best time in this artifact.
- Modification time of a `.lnk` file in `Recent`: when the shortcut was last rewritten, that is, the last time the target was opened through the shell.
- Times inside the LNK: they belong to the target file, not to the opening.

## What you can state and what you cannot

You can state:

- The user opened that target with that application. This also proves that the application ran in that user's session.
- When it was last opened (automatic lists).
- That the target existed, with that size and those times, even if it is deleted now or was on a USB drive or a network share that is no longer reachable.
- The name of the machine where a shortcut was created. A shortcut that arrived by email or in an archive carries the name of the machine of whoever built it.

You cannot state:

- Every time it was opened. You get the last access and, at most, a count.
- That a target missing from the lists was not opened. Not every program adds items to `Recent`.
- With a custom list alone, when something happened.

What affects it:

- The files belong to the user. The user can clear the recent items from the Windows settings, and any process of that user can delete the files.
- The times of a `.lnk` are file system times. A copy that does not preserve them gives the time of the copy, so collect these files with a method that keeps their timestamps.

## Worked example

Three rows as caarea writes them (invented values):

```csv
"2026-11-03T09:20:15.000000Z","WS01","jumplist:automatic",0,"live","","","C:\Users\alice\Documents\payroll.xlsx","Excel 2010 (9839aec31243a928)","alice","",0,"Opened by app Excel 2010 (9839aec31243a928): entry 7 accessed 3 time(s) machine: ws01 target modified 2026-10-28T16:02:11.000000Z","Users/alice/AppData/Roaming/Microsoft/Windows/Recent/AutomaticDestinations/9839aec31243a928.automaticDestinations-ms",,,,,
"2026-11-03T09:20:15.482113Z","WS01","lnk",0,"live","","","C:\Users\alice\Documents\payroll.xlsx","","alice","",0,"Shortcut used (file time): cwd: C:\Users\alice\Documents machine: ws01 target modified 2026-10-28T16:02:11.000000Z","Users/alice/AppData/Roaming/Microsoft/Windows/Recent/payroll.xlsx.lnk",,,,,
"2026-11-03T09:31:47.905220Z","WS01","lnk",0,"live","","","C:\Windows\System32\cmd.exe","","alice","",0,"Shortcut used (file time): args: /c powershell -w hidden -f C:\Users\alice\AppData\Local\Temp\a.ps1 machine: desktop-7k2q target modified 2026-05-14T08:30:02.000000Z","Users/alice/Desktop/Invoice.pdf.lnk",,,,,
```

How to read them:

- First row. Excel opened `payroll.xlsx` for the last time at 09:20:15 UTC, in alice's session. The time comes from `DestList`. `accessed 3 time(s)` is the count. `parentprocessname` holds the application: caarea knows this AppID and writes its name before the identifier.
- Second row. The shortcut in `Recent` for the same file. Its file time matches the first row: both describe the same opening.
- Third row. A shortcut on alice's desktop named `Invoice.pdf.lnk`. Its target is not a PDF: it is `cmd.exe` with arguments that start a hidden PowerShell script. `machine: desktop-7k2q` is not WS01: the shortcut was built on another machine. The row time is the time of the `.lnk` file on WS01. This row does not prove that alice clicked it; look for `cmd.exe` and `powershell.exe` right after 09:31:47 in the other artifacts.

## How caarea reads it

[caarea](/en/tools/caarea-execution/) reads every `*.automaticDestinations-ms`, `*.customDestinations-ms` and `*.lnk` file it finds in the folder. It writes:

| `artifact` | Source | Row time |
|------------|--------|----------|
| `jumplist:automatic` | Item of an automatic list | `DestList` last access. Without it, the time of the list file, marked `(list file time)` |
| `jumplist:custom` | Item of a custom list | Time of the list file, marked `(list file time)` |
| `lnk` | A `.lnk` file | Modification time of the `.lnk` file |

The target goes in `processname`. The arguments, working directory, machine identifier and the target's modification time go in `commandline`. The user comes from the `Users\<name>` part of the path. Well-known AppIDs are written with the application name; the others stay as the identifier.

```bash
caarea -d <folder> -o timeline.csv
```

## Quick reference

| Item | Value |
|------|-------|
| Recent shortcuts | `%APPDATA%\Microsoft\Windows\Recent\*.lnk` |
| Automatic lists | `%APPDATA%\Microsoft\Windows\Recent\AutomaticDestinations\` |
| Custom lists | `%APPDATA%\Microsoft\Windows\Recent\CustomDestinations\` |
| Available from | Jump Lists: Windows 7 |
| Best timestamp | `DestList` last access (automatic lists) |
| Proves | The user opened the target with that application |
| User | Owner of the profile |
| caarea `artifact` | `jumplist:automatic`, `jumplist:custom`, `lnk` |
