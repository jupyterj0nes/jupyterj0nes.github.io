---
layout: post
title: "PCA text files on Windows 11: PcaAppLaunchDic.txt and PcaGeneralDb0.txt"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 90
lang: en
ref: windows-pca-launch-dictionary
tags: [windows, pca, execution, artifacts]
description: "Reference page for the Program Compatibility Assistant text files of Windows 11 22H2 and later: where they are, the format of each line, what the time means and what a row proves."
comments: true
---

The Program Compatibility Assistant (PCA) is the Windows service (`PcaSvc`) that watches programs for compatibility problems. From Windows 11 22H2 it writes what it sees in plain text files. The question they answer is: **which executable was launched, from which full path, and when was the last time?** They need no parser: you can read them with a text editor.

## Where it lives

```
C:\Windows\appcompat\pca\PcaAppLaunchDic.txt
C:\Windows\appcompat\pca\PcaGeneralDb0.txt
C:\Windows\appcompat\pca\PcaGeneralDb1.txt
```

The files exist on Windows 11 version 22H2 and later. They do not exist on Windows 10.

## What it records

**`PcaAppLaunchDic.txt`** has one line per executable. Each line has two fields separated by a vertical bar:

```
<full path of the executable>|<last launch, yyyy-MM-dd HH:mm:ss.fff>
```

Example:

```
C:\Users\alice\Downloads\update.exe|2026-11-03 09:12:50.412
```

| Field | Meaning |
|-------|---------|
| Path | Full path of the executable, with drive letter |
| Time | Last launch of that executable, in **UTC**, with milliseconds |

It is a dictionary: the path is the key. A new launch of the same path replaces the time. Earlier launches are not kept.

**`PcaGeneralDb0.txt`** (and `PcaGeneralDb1.txt`) has one line per event that PCA recorded about a program. Each line has eight fields separated by a vertical bar:

```
<time>|<record type>|<path>|<product name>|<company>|<version>|<program id>|<message>
```

| Field | Meaning |
|-------|---------|
| Time | When PCA recorded the event, UTC |
| Record type | A number that classifies the event |
| Path | Path of the executable. It can start with an environment variable (`%programfiles%\...`) and is in lower case |
| Product name, company, version | Data from the version resource of the binary. They can be empty |
| Program id | Identifier of the program, the same kind of identifier Amcache uses |
| Message | Text of the event, for example `Abnormal process exit with code 0x1` |

## What you can state and what you cannot

You can state:

- From `PcaAppLaunchDic.txt`: the executable at that path was launched, and the time of its last launch. This is evidence of execution with a full path and a precise time.
- From `PcaGeneralDb0.txt`: PCA recorded that event for that program at that time. A line with `Abnormal process exit` says the process ran and ended with that exit code.
- The product name and company that the binary declared. An attacker's tool with an empty or a false company name shows here.

You cannot state:

- The user. Neither file records the account.
- The command line, the parent process or the hash.
- How many times a program ran, or when it ran before the last time.
- That a program not listed did not run. PCA does not record every process. Use Prefetch, BAM and the event logs to cover the rest.

What affects it:

- They are text files. An administrator can edit a line or delete the file with any editor, and nothing in the file reveals the change. Compare with the `$MFT` and the USN journal: a deletion or a rewrite of these files leaves records there.
- The files are specific to recent Windows 11. On other versions their absence is normal.

## Worked example

Three rows as caarea writes them (invented values):

```csv
"2026-11-03T09:12:50.412000Z","WS01","pca:launch",0,"live","","","C:\Users\alice\Downloads\update.exe","PcaSvc","","",0,"PCA: last launch","Windows/appcompat/pca/PcaAppLaunchDic.txt",,,,,
"2026-11-03T09:14:31.077000Z","WS01","pca:launch",0,"live","","","C:\Program Files\7-Zip\7zFM.exe","PcaSvc","","",0,"PCA: last launch","Windows/appcompat/pca/PcaAppLaunchDic.txt",,,,,
"2026-11-03T09:13:05.221000Z","WS01","pca:general",0,"live","","","%programfiles%\example tool\helper.exe","PcaSvc","","",0,"PCA driver / abnormal exit: example tool | example corp | 1.0.0.0 | 0006a1b2c3d4e5f60718293a4b5c6d7e8f900000ffff | Abnormal process exit with code 0x1 | exit Abnormal process exit with code 0x1","Windows/appcompat/pca/PcaGeneralDb0.txt",,,,,
```

How to read them:

- First row. `update.exe` in alice's Downloads folder was launched at 09:12:50.412 UTC. It is the last launch of that path. The user columns are empty: the path suggests alice, the file does not say it. Confirm the account with BAM or UserAssist.
- Second row. `7zFM.exe` was launched at 09:14:31. Next to the first row, it places the use of an archiver ninety seconds after an unknown executable ran.
- Third row. From `PcaGeneralDb0.txt`. At 09:13:05 PCA recorded that `helper.exe` ended with exit code `0x1`. The process ran and ended in an abnormal way. The path starts with `%programfiles%` and is in lower case, as the file writes it. The text holds, in order: the label caarea gives to the record type, product name, company, version, program id and the message. The message appears a second time after `exit`.
- `parentprocessname` is `PcaSvc` in all rows. It is the service that recorded the event, not the real parent of the process.

## How caarea reads it

[caarea](/en/tools/caarea-execution/) recognises the files by name: `PcaAppLaunchDic.txt` and any `PcaGeneralDb*.txt`. It splits each line on the vertical bar, converts the time to the timeline format and writes one row per line. Lines without a valid time are skipped.

| `artifact` | File | Row time | `commandline` |
|------------|------|----------|---------------|
| `pca:launch` | `PcaAppLaunchDic.txt` | Second field: last launch | `PCA: last launch` |
| `pca:general` | `PcaGeneralDb*.txt` | First field: event time | A label for the record type, then the remaining fields |

The times in the files are already UTC. caarea does not shift them.

```bash
caarea -d <folder> -o timeline.csv
```

## Quick reference

| Item | Value |
|------|-------|
| Folder | `C:\Windows\appcompat\pca\` |
| Files | `PcaAppLaunchDic.txt`, `PcaGeneralDb0.txt`, `PcaGeneralDb1.txt` |
| Available from | Windows 11 version 22H2 |
| Format | Text, fields separated by a vertical bar |
| Timestamp | UTC. Launch dictionary: last launch. General database: event time |
| Proves execution | Yes (launch dictionary) |
| User | Not recorded |
| History | Only the last launch per path |
| caarea `artifact` | `pca:launch`, `pca:general` |
