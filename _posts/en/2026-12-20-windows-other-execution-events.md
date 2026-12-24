---
layout: post
title: "Other Execution Events: AppLocker, BITS, Shell-Core, MSI, Crashes, 4648, 5145 and Log Clearing"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 180
lang: en
ref: windows-other-execution-events
tags: [windows, event-logs, execution, artifacts]
description: "A field guide to AppLocker, BITS, Shell-Core, Windows Installer and Security records."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

A BITS download, an AppLocker block and an application crash leave different records. Start with the provider, path and outcome of each operation.

## Where it lives and what it records

All files are in `C:\Windows\System32\winevt\Logs\`.

| Source (channel) | Events | Meaning | Exists when |
|------------------|--------|---------|-------------|
| `Microsoft-Windows-AppLocker/EXE and DLL` | 8002, 8003, 8004 | Executable or DLL allowed / would be blocked (audit mode) / blocked | An AppLocker policy is applied |
| `Microsoft-Windows-AppLocker/MSI and Script` | 8005, 8006, 8007 | The same three verdicts for installers and scripts | An AppLocker policy is applied |
| `Microsoft-Windows-AppLocker/Packaged app-Execution` | 8020, 8021, 8022 | The same for packaged apps | An AppLocker policy is applied |
| `Microsoft-Windows-Bits-Client/Operational` | 3, 4 | BITS job created / completed: job title, owner, the process that created it | The channel is enabled |
| | 59, 60 | Transfer started / stopped: the URL and the bytes transferred | |
| `Microsoft-Windows-Shell-Core/Operational` | 9707, 9708 | A `Run` or `RunOnce` command started / finished | The channel is enabled |
| `Application`, provider `MsiInstaller` | 1040 | Installer transaction begins: package path and client PID | Always |
| | 1033, 1034 | Product installed / removed: name, version, manufacturer | |
| | 11707, 11708, 11724 | Installation completed / failed / removal completed | |
| `Application`, provider `Application Error` | 1000 | A program crashed: name, version, faulting module, exception code, path, PID | Always |
| `Application`, provider `Windows Error Reporting` | 1001 | Report of a fault: event name, program, module | Always |
| `System`, provider `USER32` | 1074 | A process asked for a shutdown or restart: process, user, reason | Always |
| `Security` | 4648 | A logon was attempted with explicit credentials: the process, the account used, the target server | Audit Logon is on |
| `Security` | 5145 | A file or pipe on a network share was checked for access: share, relative name, client address | **Audit Detailed File Share** is on |
| `Security` | 1102 | The audit log was cleared, with the account | Always |
| `System` | 104 | Another log was cleared: channel, account | Always |
| `Application`, provider `MSSQLSERVER` or `MSSQL$<instance>` | 15457 | A SQL Server configuration option changed: name, old value, new value | SQL Server is installed |

Notes on the mechanism of three of them:

- **BITS** is the Windows background transfer service. `bitsadmin /transfer` and `Start-BitsTransfer` create jobs. The service downloads, not the tool: the URL is in these events.
- **5145 on `IPC$`** shows remote execution arriving. Creating a service remotely opens the pipe `svcctl`. Creating a task remotely opens `atsvc`. PsExec opens pipes whose name starts with `PSEXESVC`. The event gives the address of the client.
- **15457 with `xp_cmdshell`** changed from 0 to 1 means that SQL Server can now run operating system commands. Those commands are children of `sqlservr.exe`.

## Checking the provider and outcome

You can state:

- A file was allowed to run, for which user (8002, 8003, 8005, 8006).
- A URL was downloaded through BITS and how many bytes arrived (59, 60).
- A program was running at the time it crashed (1000).
- A program used the credentials of another account (4648), and from which address a remote-execution pipe was opened (5145).
- A log was cleared, when and by which account (1102, 104).

You cannot state:

- **That a downloaded file ran** from the BITS events. They describe the transfer.
- **That a logon succeeded** from 4648. It records the attempt on the host that made it.
- **What was created through a pipe** from 5145. Join it with the 7045 or the 4698 of the same second.
- **Which commands ran through `xp_cmdshell`** from 15457. It records the option change only.
- **Anything about the period before a 1102 or a 104** in that log. The events are gone, so their absence proves nothing.

Retention: every channel overwrites its oldest events when full. 5145 is written for each access check on a share, so with that subcategory on, the Security log rolls over quickly.

## Worked example

Real rows from the public EVTX-to-MITRE-Attack and DeepBlueCLI collections, as caarea writes them. Columns shown: `timestamp`, `artifact`, `processname`, `subject_username`, `commandline`.

| timestamp | artifact | processname | subject_username | commandline |
|-----------|----------|-------------|------------------|-------------|
| `2021-10-21T18:05:47.899173Z` | `evtx:bits:60` | `BITS Transfer` | `NT AUTHORITY\SYSTEM` | `BITS transfer stopped: https://releases.ubuntu.com/20.04.3/ubuntu-20.04.3-desktop-amd64.iso (2497476607 bytes)` |
| `2020-08-01T21:32:10.598291Z` | `evtx:mssql:15457` | `sqlservr.exe` | `S-1-5-21-4230534742-2542757381-3142984815-1111` | `SQL Server option 'xp_cmdshell' changed from 0 to 1` |
| `2021-03-26T16:17:29.210562Z` | `evtx:1102` | `Security.evtx` | `OFFSEC\admmig` | `Event log cleared: Security` |
| `2016-08-18T20:11:24.000000Z` | `evtx:1000` | `C:\Windows\system32\rundll32.exe` | | `Application crash: rundll32.exe 6.1.7600.16385 faulting module KERNELBASE.dll exception c0000005` |

- Row 1: 2.5 GB arrived from that URL through BITS. In rows 59 and 60, `processname` is the name of the job.
- Row 2: `xp_cmdshell` was enabled. The user is a SID because the event gives only the SID.
- Row 3: the Security log was cleared by `OFFSEC\admmig`. In a 1102 or 104 row, `processname` is the log that was cleared.
- Row 4: `rundll32.exe` was running at 20:11:24 and crashed with an access violation (`c0000005`).

## Reading the CAAREA rows

`artifact` values: `evtx:applocker:<id>` (8002 to 8007, 8020 to 8022), `evtx:bits:3`, `evtx:bits:4`, `evtx:bits:59`, `evtx:bits:60`, `evtx:shell:9707`, `evtx:shell:9708`, `evtx:msi:<id>` (1033, 1034, 1040, 11707, 11708, 11724), `evtx:1000`, `evtx:1001`, `evtx:1074`, `evtx:4648`, `evtx:5145`, `evtx:1102`, `evtx:104` and `evtx:mssql:15457`.

- AppLocker: `processname` is the file path and `commandline` is `AppLocker allowed`, `AppLocker audit: would be blocked` or `AppLocker blocked`, with the rule name, the path and the signer when the file is signed.
- 4648: `processname` and `pid` are the program that used the credentials, `target_username` is the account used, and `commandline` names the target server.
- 5145: caarea keeps only the events on `IPC$` whose pipe is `svcctl`, `atsvc` or `winreg`, or starts with `PSEXESVC`, `PAExec`, `RemCom`, `CSExec`, or with the default Cobalt Strike prefixes `msse-`, `postex_`, `status_`, `msagent_`. All other 5145 events are left out.
- Some rows have a fixed label in `parentprocessname` (`explorer.exe` for 9707, `msiexec.exe` for MSI, `WerFault.exe` for crashes, `wevtutil.exe / Clear-EventLog` for log clearing). It is not a parent read from the event.

```bash
caarea -d <folder> -o timeline.csv
```

More in [CAAREA in two minutes](/en/tools/caarea-execution/).

## Quick reference

| Fact | Event |
|------|-------|
| A file was allowed to run or blocked | AppLocker 8002 / 8003 (ran), 8004 (blocked) |
| A background download | BITS 59 / 60 (URL), 3 (who created the job) |
| A Run key command at logon | Shell-Core 9707 |
| An installation | MsiInstaller 1040, 1033, 11707 |
| A crash | Application Error 1000, WER 1001 |
| A shutdown or restart request | USER32 1074 |
| A program using other credentials | Security 4648 |
| The origin of a remote execution | Security 5145 on `IPC$` |
| A log cleared | Security 1102, System 104 |
| `xp_cmdshell` enabled | SQL Server 15457 |

**References** · [AppLocker](https://learn.microsoft.com/en-us/windows/security/application-security/application-control/app-control-for-business/applocker/using-event-viewer-with-applocker) · [BITS](https://learn.microsoft.com/en-us/windows/win32/bits/about-bits) · [1102](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-1102)
