---
layout: post
title: "Windows Error Reporting: a crash proves the program ran"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 200
lang: en
ref: windows-wer-crash-reports
tags: [windows, wer, execution, artifacts]
description: "Report.wer files and the Application Error 1000 and Windows Error Reporting 1001 events: what a crash report records, what it proves about execution, and how caarea reads it."
comments: true
---

When a program crashes or stops responding, Windows Error Reporting (WER) writes a report file and two events in the Application log. A process has to be running to crash. So each report answers one question: **which program was running at that moment, from which path**. Tools written in a hurry, exploits and injected code crash often, and the report stays on disk after the process is gone.

## Where it lives

| Source | Path |
|--------|------|
| System-wide reports | `C:\ProgramData\Microsoft\Windows\WER\ReportArchive\<folder>\Report.wer` and `...\WER\ReportQueue\<folder>\Report.wer` |
| Per-user reports | `C:\Users\<user>\AppData\Local\Microsoft\Windows\WER\ReportArchive\` and `ReportQueue\` |
| Events | `C:\Windows\System32\winevt\Logs\Application.evtx`: event 1000, provider `Application Error`; event 1001, provider `Windows Error Reporting` |

`ReportQueue` holds reports waiting to be sent. `ReportArchive` holds reports already processed. The folder name starts with the kind of report and the program, for example `AppCrash_svc_update.exe_...`.

WER is on by default. It can be turned off by policy or with the value `Disabled = 1` under `HKLM\SOFTWARE\Microsoft\Windows\Windows Error Reporting`. When it is off there are no reports.

## What it records

`Report.wer` is a text file in UTF-16, one `Key=Value` per line.

| Key | Meaning |
|-----|---------|
| `EventType` | Kind of failure: `APPCRASH`, `BEX`, `CLR20r3` (.NET), `AppHangB1` (not responding)... |
| `EventTime` | When the failure happened. A FILETIME written as a decimal number, **UTC** |
| `UploadTime` | When the report was sent, same format |
| `Sig[n].Name`, `Sig[n].Value` | The problem signature. For `APPCRASH`: application name, version and timestamp; fault module name, version and timestamp; exception code; exception offset |
| `AppName`, `AppPath` | Display name and full path of the program |
| `TargetAppId` | Identifier of the program. It ends in the executable name. On Windows 10 and later its middle segment is `0000` followed by the SHA-1 of the executable |
| `AppSessionGuid` | Its first group is the process id, in hexadecimal |
| `FriendlyEventName` | Text shown to the user (`Stopped working`) |
| `IsFatal` | `1` when the process ended |
| `LoadedModule[n]` | Modules loaded in the process when it failed |

The events carry the same data in positional fields:

| Event | Fields |
|-------|--------|
| 1000 `Application Error` | Application name, version, fault module, exception code, fault offset, process id (hexadecimal), application path, module path |
| 1001 `Windows Error Reporting` | Event name (`APPCRASH`...), the signature values P1 to P10, the paths of the attached files |

The time of an event is its `TimeCreated`, UTC.

## What you can state and what you cannot

You can state:

- That program was running on that host at `EventTime`, from `AppPath`.
- Which module failed and with which exception code. `c0000005` is an access violation.
- From a per-user report, which profile it belongs to.
- With `LoadedModule[n]`, which DLLs were inside the process. A DLL loaded from a temp folder inside a system process is a lead.

You cannot state:

- When the process started or how long it ran. The report gives the moment of the failure.
- What the program did before failing.
- That a program did not run because there is no report. Only failures are recorded.

Retention: Windows removes old reports, and Disk Cleanup offers to delete them. Do not count on a complete history.

What an attacker does: deletes the `WER` folders or clears the Application log. The two are independent. Clearing the log leaves the `Report.wer` files, and deleting the files leaves the events.

## A worked example

`C:\ProgramData\Microsoft\Windows\WER\ReportArchive\AppCrash_svc_update.exe_5e1c\Report.wer`:

```
Version=1
EventType=APPCRASH
EventTime=134407214502345670
Sig[0].Name=Application Name
Sig[0].Value=svc_update.exe
Sig[1].Name=Application Version
Sig[1].Value=0.0.0.0
Sig[2].Name=Application Timestamp
Sig[2].Value=6748f1c2
Sig[3].Name=Fault Module Name
Sig[3].Value=ntdll.dll
Sig[4].Name=Fault Module Version
Sig[4].Value=10.0.19041.5007
Sig[5].Name=Fault Module Timestamp
Sig[5].Value=5b6db230
Sig[6].Name=Exception Code
Sig[6].Value=c0000005
Sig[7].Name=Exception Offset
Sig[7].Value=000000000001a2b3
FriendlyEventName=Stopped working
AppSessionGuid=00001a2c-0001-0004-6a1e-0b2c4d65db01
AppName=svc_update.exe
AppPath=C:\Users\alice\AppData\Local\Temp\svc_update.exe
IsFatal=1
```

The row caarea writes:

```csv
"2026-12-02T21:44:10.234567Z","WS01","wer",0,"live","","","C:\Users\alice\AppData\Local\Temp\svc_update.exe","WerFault.exe","","",6700,"WER APPCRASH (Stopped working): svc_update.exe | 0.0.0.0 | 6748f1c2 | ntdll.dll | 10.0.19041.5007 | 5b6db230 | c0000005 | 000000000001a2b3 | fatal","ProgramData/Microsoft/Windows/WER/ReportArchive/AppCrash_svc_update.exe_5e1c/Report.wer",,,,,
```

How to read it:

- `timestamp` is `EventTime` converted to UTC. `134407214502345670` is 2 December 2026, 21:44:10.
- `processname` is `AppPath`: a program named like a service updater, running from a user's temp folder.
- `pid` is 6700, which is `1a2c` in hexadecimal, the first group of `AppSessionGuid`. Use it to find the same process in events 4688 or Sysmon 1.
- `commandline` is the event type, the friendly name and the signature values in order: application, version, timestamp, module, module version, module timestamp, exception code, offset.
- `parentprocessname` is `WerFault.exe`. It is the component that wrote the report, not the parent of the crashed process.
- `subject_username` is empty because the report is under `ProgramData`. A report under `C:\Users\alice\AppData\...` gives `alice`.

## How caarea reads it

caarea reads every file named `Report.wer`, in `ReportArchive` and `ReportQueue`, system-wide and per user, and the two events of the Application log.

| `artifact` | Source | Row time |
|------------|--------|----------|
| `wer` | `Report.wer` | `EventTime`; if missing, `UploadTime`; if both are missing, the last write time of the file |
| `evtx:1000` | Event 1000, `Application Error` | `TimeCreated` of the event |
| `evtx:1001` | Event 1001, `Windows Error Reporting` | `TimeCreated` of the event |

For `wer`, `processname` is `AppPath`. When the report has no `AppPath` it is the last segment of `TargetAppId`, then `AppName`, then the first signature value. For `evtx:1000`, `processname` is the application path and `commandline` reads `Application crash: <name> <version> faulting module <module> exception <code>`. For `evtx:1001`, `processname` is P1 and `commandline` starts with `WER <event name>:`. caarea does not write the SHA-1 of `TargetAppId`; read it in the file.

One crash usually gives three rows: one `wer`, one `evtx:1000` and one `evtx:1001`, close in time.

```bash
caarea -d <folder> -o timeline.csv
```

The rest of the sources and options are in [caarea: what ran on that machine](/en/tools/caarea-execution/).

## Quick reference

| | |
|---|---|
| **Location** | `ProgramData\Microsoft\Windows\WER\ReportArchive` and `ReportQueue`; the same two folders under `Users\<user>\AppData\Local\Microsoft\Windows\WER`; `Application.evtx` |
| **Answers** | Which program was running when it failed, from which path, with which PID |
| **Times** | `EventTime` and `TimeCreated`, UTC: the moment of the failure |
| **Does not record** | Process start, command line, programs that did not fail |
| **Off switch** | `HKLM\SOFTWARE\Microsoft\Windows\Windows Error Reporting\Disabled = 1` |
| **caarea `artifact`** | `wer`, `evtx:1000`, `evtx:1001` |
