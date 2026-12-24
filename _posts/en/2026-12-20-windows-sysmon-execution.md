---
layout: post
title: "Sysmon as an Execution Source: Process Creation and What a Process Did"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 120
lang: en
ref: windows-sysmon-execution
tags: [windows, sysmon, execution, artifacts]
description: "Follow a ProcessGuid from process creation to file and network activity."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

The CAAREA exercise contains 617 Sysmon process starts. Of those, 31 precede the cutoff and 586 fall inside the case. Reconstructing the tree requires both groups.

## Where it lives

- Channel `Microsoft-Windows-Sysmon/Operational`, file `C:\Windows\System32\winevt\Logs\Microsoft-Windows-Sysmon%4Operational.evtx`.
- Windows 11 offers [built-in Sysmon as an optional feature](https://learn.microsoft.com/en-us/windows/security/operating-system-security/sysmon/overview). The standalone Sysinternals version is also available. Check which variant was enabled and when.
- The configuration file decides which events are written and which are filtered out. Two examples: network connections (event 3) and image loads (event 7) are not logged unless the configuration turns them on. The hash algorithms of event 1 are also set there.

## What it records

### Process starts, image loads and file creation

| Event | Meaning | Fields that matter |
|-------|---------|--------------------|
| 1 | Process created | `Image`, `CommandLine`, `User`, `ProcessGuid`, `ProcessId`, `Hashes`, `OriginalFileName`, `IntegrityLevel`, `LogonId`, `ParentImage`, `ParentCommandLine`, `ParentProcessGuid` |
| 5 | Process terminated | `Image`, `ProcessGuid`, `ProcessId` |
| 6 | Driver loaded | `ImageLoaded`, `Hashes`, `Signed`, `Signature` |
| 7 | Image (DLL) loaded by a process | `Image`, `ImageLoaded`, `Signed`, `Signature` |
| 11 | File created | `Image` (who wrote it), `TargetFilename` |

Events that show what a running process did:

| Event | Meaning |
|-------|---------|
| 2 | Changed the creation time of a file |
| 3 | Opened or accepted a network connection |
| 8 | Started a thread in another process (`CreateRemoteThread`) |
| 10 | Opened another process (`GrantedAccess` holds the access mask) |
| 15 | Wrote a named stream (alternate data stream) |
| 17 | Created a named pipe |
| 19, 20, 21 | Registered a WMI event filter, a consumer, or bound one to the other |
| 22 | Made a DNS query |
| 23, 26 | Deleted a file (23 also keeps a copy in the archive directory) |
| 25 | Process tampering: the image in memory was replaced |
| 27, 28 | Sysmon blocked the writing of an executable / blocked file shredding |
| 29 | A new executable file was written |

Three fields of event 1 are not in Security 4688:

- **`ProcessGuid`** is a unique identifier of the process. Windows reuses PIDs; it does not reuse this value. The events that the process causes later (3, 11, 22, and 10 as `SourceProcessGUID`) carry the same value, so you can join them with its event 1 without a doubt.
- **`Hashes`** identifies the file whatever its name. `OriginalFileName` comes from the version resource of the file: `Image` = `C:\Users\Public\svc.exe` with `OriginalFileName` = `PsExec.c` is a renamed PsExec.
- **`ParentCommandLine`** gives the arguments of the parent without having to look for the parent's own event.

## File creation and process creation

Event 11 identifies the process that wrote a file. To establish that the target ran, I look for its own Event 1.

![A selected process start in the CAAREA demo.](/assets/images/caarea/event.jpg)

You can state:

- The process was created, with that command line, by that parent, and the file had those hashes.
- That one process, identified by `ProcessGuid`, connected to an address, opened `lsass.exe`, wrote a file or created a pipe.

You cannot state:

- **That something did not happen** because there is no event. The configuration may exclude it. Read the configuration in use before stating an absence.
- **That the log is complete.** Sysmon is a service with a driver; an administrator can stop it, unload the driver or load a configuration that logs nothing. Sysmon writes event 4 when its service changes state and event 16 when its configuration changes.

Retention: the channel has a maximum size and overwrites its oldest events when it is full. With image loads or network connections enabled, the log fills quickly. Clearing the channel leaves event 104 in the System log.

## Worked example

Real rows from the public EVTX-to-MITRE-Attack and DeepBlueCLI collections, as caarea writes them. Columns shown: `timestamp`, `artifact`, `processname`, `pid`, `commandline`.

| timestamp | artifact | processname | pid | commandline |
|-----------|----------|-------------|-----|-------------|
| `2023-04-19T17:46:27.021276Z` | `evtx:sysmon:1` | `C:\Windows\System32\wevtutil.exe` | 9044 | `"C:\WINDOWS\system32\wevtutil.exe" cl security` |
| `2021-12-04T21:19:16.804487Z` | `evtx:sysmon:17` | `C:\Windows\PSEXESVC.exe` | 4752 | `Pipe created: \PSEXESVC` |
| `2021-12-04T21:19:17.757697Z` | `evtx:sysmon:22` | `C:\TOOLS\PsExec64.exe` | 2124 | `DNS query: fs03vuln -> 10.23.42.38;` |
| `2021-10-21T20:40:43.136112Z` | `evtx:sysmon:10` | `C:\TOOLS\Mimikatzx64\mimikatz.exe` | 2032 | `Process opened: C:\Windows\system32\lsass.exe (PID 512), access 0x1010` |
| `2021-11-30T22:05:50.864921Z` | `evtx:sysmon:3` | `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe` | 2668 | `Network connection (tcp, outbound): 10.23.42.38:62095 -> 10.23.123.11:443 (-)` |

- Row 1 is a process creation. In the same row, `parentprocessname` is `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe`, `subject_username` is `VALKYRIE\fgaeta` and `target_username` is `High`: caarea writes the integrity level of event 1 in that column.
- Rows 2 and 3 come from the same host and the same PsExec run: the service binary `PSEXESVC.exe` creates its pipe, and the client `PsExec64.exe` resolves a host name.
- Row 4: the process column is always the process that acted. The process it opened is in `commandline`, with the access mask.
- Row 5: the same rule. The connection is in `commandline` and the process that made it is in `processname`.

## Reading the CAAREA rows

caarea reads every `.evtx` in the evidence and keeps the events whose provider is Sysmon. The `artifact` value is `evtx:sysmon:<id>`: `evtx:sysmon:1`, `evtx:sysmon:5`, `evtx:sysmon:6`, `evtx:sysmon:7`, `evtx:sysmon:11`, and `evtx:sysmon:2`, `:3`, `:8`, `:10`, `:15`, `:17`, `:19` to `:23`, `:25` to `:29`.

- Event 1: `processname` = `Image`, `commandline` = `CommandLine`, `parentprocessname` = `ParentImage`, `subject_username` = `User`, `target_username` = `IntegrityLevel`, `pid` = `ProcessId`.
- Events 8 and 10: `processname` = `SourceImage`. Events 6 and 7: `processname` = `ImageLoaded`; for 7, `parentprocessname` is the process that loaded it.
- The other events: `processname` = `Image` and a sentence in `commandline` (`File created: ...`, `DNS query: ...`, `Pipe created: ...`). The file events 23, 26, 27, 28 and 29 include the hashes in that sentence.
- The `ProcessGuid` pair of event 1 is used to rebuild the process tree. The hashes and the parent command line of event 1 are not columns of the timeline: read them in the original event.

```bash
caarea -d <folder> -o timeline.csv --hunt
```

More in [CAAREA in two minutes](/en/tools/caarea-execution/).

## Quick reference

| Item | Value |
|------|-------|
| Log | `Microsoft-Windows-Sysmon%4Operational.evtx` |
| Needs | Sysmon installed; the configuration decides what is logged |
| Execution | 1 process, 5 exit, 6 driver, 7 image load, 11 file created |
| Activity | 2, 3, 8, 10, 15, 17, 19-21, 22, 23/26, 25, 27-29 |
| Join key | `ProcessGuid` (never reused) |
| File identity | `Hashes`, `OriginalFileName` |
| On by default | No. Not part of Windows |
| caarea `artifact` | `evtx:sysmon:<id>` |

**References** · [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon) · [EVTX-ATTACK-SAMPLES](https://github.com/sbousseaden/EVTX-ATTACK-SAMPLES)
