---
layout: post
title: "Security 4688 and 4689: Process Creation and Exit"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 110
lang: en
ref: windows-4688-process-creation
tags: [windows, event-4688, execution, artifacts]
description: "Reference page for Security events 4688 and 4689: what has to be enabled, which fields matter, what they prove and how caarea writes them to a timeline."
comments: true
---

Event 4688 of the Security log records each process that is created on a Windows host: the executable, the account, the new PID and the PID of the process that created it. Event 4689 records the exit of a process. They answer one question: **what ran on this host, when, under which account and started by which process**.

## Where it lives

- Channel `Security`, file `C:\Windows\System32\winevt\Logs\Security.evtx`, provider `Microsoft-Windows-Security-Auditing`.
- 4688 is written only when the audit subcategory **Audit Process Creation** (Advanced Audit Policy, category *Detailed Tracking*) is set to Success. 4689 needs **Audit Process Termination**.
- The command line is a separate setting: GPO *Computer Configuration > Administrative Templates > System > Audit Process Creation > Include command line in process creation events*. In the registry it is `HKLM\SOFTWARE\Microsoft\Windows\CurrentVersion\Policies\System\Audit\ProcessCreationIncludeCmdLine_Enabled = 1`. The setting exists since Windows 8.1 and Server 2012 R2; older systems received it with update KB3004375.

On a live host, `auditpol /get /category:"Detailed Tracking"` shows whether both subcategories are on.

## What it records

| Event | Meaning | Fields that matter |
|-------|---------|--------------------|
| 4688 | A new process has been created | `NewProcessName`, `NewProcessId`, `ProcessId` (the creator), `CommandLine`, `SubjectUserName` / `SubjectDomainName`, `TargetUserName`, `ParentProcessName`, `TokenElevationType`, `MandatoryLabel` |
| 4689 | A process has exited | `ProcessName`, `ProcessId`, `Status` (exit code), `SubjectUserName` |
| 4608 | Windows is starting up | No process fields. It marks a boot |

How to read the 4688 fields:

- **`NewProcessId` is the new process. `ProcessId` is the process that created it.** Both are written in hexadecimal (`0xb1c` is 2844).
- **`SubjectUserName`** is the account of the creator. **`TargetUserName`** is filled when the new process runs under a different account, for example with `runas`. It exists since Windows 10 and Server 2016.
- **`ParentProcessName`** exists only since Windows 10 and Server 2016. Older systems give only the creator PID. To name the parent there, look for the latest 4688 before the child whose `NewProcessId` equals that PID, inside the same boot.
- **`TokenElevationType`**: `%%1936` is a full token on a system or account without UAC split, `%%1937` is an elevated token, `%%1938` is a limited token.
- **`MandatoryLabel`** is the integrity level as a SID: `S-1-16-8192` Medium, `S-1-16-12288` High, `S-1-16-16384` System.

Windows reuses PIDs. A PID identifies a process only between its 4688 and its 4689, and never across a boot. 4608 is the boot marker: every PID seen before it belongs to processes that no longer exist.

## What you can state and what you cannot

You can state:

- The process was created at that time, under that account, by that creator PID.
- The exact command line, when command-line auditing was on.
- When the process ended and with which exit code, when 4689 is present.

You cannot state:

- **What file it was.** The event has no hash. A renamed binary appears under its new name.
- **What the process did** after it started.
- **That something did not run.** The subcategory is not enabled by default, so a host with the default policy has no 4688 at all. Check the policy and the time span of the log first.
- **That a process had no arguments** because `CommandLine` is empty. An empty field means the command-line setting was off.

Retention: the Security log has a maximum size (20 MB by default) and overwrites its oldest events when it is full. Process auditing writes many events, so the log may cover a short period. Read the first and the last event before drawing conclusions about a date.

Clearing the log writes event 1102 with the account that did it. Changing the audit policy, for example with `auditpol`, writes event 4719.

## Worked example

Three real rows from public sample collections (DeepBlueCLI, EVTX-to-MITRE-Attack and EVTX-ATTACK-SAMPLES), as caarea writes them. Columns shown: `timestamp`, `processname`, `parentprocessname`, `subject_username`, `pid`, `commandline`.

| timestamp | processname | parentprocessname | subject_username | pid | commandline |
|-----------|-------------|-------------------|------------------|-----|-------------|
| `2016-08-18T16:59:20.029195Z` | `C:\Windows\System32\more.com` | `C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe (PID: 1432)` | `IE10WIN7\IEUser` | 2628 | `"C:\Windows\system32\more.com"` |
| `2020-07-09T19:07:25.706014Z` | `C:\Windows\System32\wevtutil.exe` | | `OFFSEC\admmig` | 2844 | `"C:\Windows\system32\wevtutil.exe"  cl Security` |
| `2021-12-07T17:33:01.397814Z` | `\Device\Mup\VBoxSvr\Users\bouss\Downloads\MalSeclogon-master\x64\Debug\MalSeclogon.exe` | `C:\Windows\System32\cmd.exe` | `MSEDGEWIN10\IEUser` | 8612 | `N/A` |

- Row 1 comes from a Windows 7 host. The event has no parent name. caarea found the 4688 of PID 1432 in the same log and wrote its name, with `(PID: 1432)` to show that the name was resolved and not read from the event.
- Row 2 has command-line auditing on. The command clears the Security log. With `--hunt`, the row gets `hunt = significant` and `hunt_why` starts with `rule CMD-LOG-CLEAR (high)`. The parent is empty: the event names none and the creator's own 4688 is not in the log.
- Row 3 is a Windows 10 host with the parent name in the event and command-line auditing off: `commandline` is `N/A`. The path starts with `\Device\Mup\`, so the executable ran from a network share.

A 4689 row has the same `processname` and `pid`, and its `commandline` is `Process exited (status 0x0)`.

## How caarea reads it

caarea reads every `.evtx` in the evidence and keeps these events by provider and event id. It writes three `artifact` values: `evtx:4688`, `evtx:4689` and `evtx:4608`.

- `processname` is `NewProcessName`, `pid` is `NewProcessId` in decimal, `commandline` is `CommandLine` (`N/A` when absent).
- `subject_username` is `DOMAIN\user` of the creator, `target_username` is the target account.
- `parentprocessname` is `ParentProcessName`, or the resolved name with `(PID: n)`.

```bash
caarea -d <folder> -o timeline.csv --hunt
```

`--hunt` applies the command-line and parent-child rules to these rows. The details are in [caarea: what ran on that machine](/en/tools/caarea-execution/).

## Quick reference

| Item | Value |
|------|-------|
| Log | `Security.evtx` |
| Events | 4688 creation, 4689 exit, 4608 boot |
| Needs | Audit Process Creation / Audit Process Termination (Success) |
| Command line | GPO *Include command line in process creation events* |
| Parent name | Only since Windows 10 / Server 2016 |
| On by default | No |
| No hash | The file is identified by path only |
| Cleared | Event 1102 |
| caarea `artifact` | `evtx:4688`, `evtx:4689`, `evtx:4608` |
