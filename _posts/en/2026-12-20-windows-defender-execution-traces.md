---
layout: post
title: "Microsoft Defender as a Witness of Execution: Operational Events and MPLog"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 170
lang: en
ref: windows-defender-execution-traces
tags: [windows, defender, execution, artifacts]
description: "Reference page for Microsoft Defender as an execution source: Operational events 1006-1008, 1015, 1116-1119, 5001 and 5007, and the MPLog support logs, with what each proves and how caarea writes them."
comments: true
---

Microsoft Defender Antivirus writes down what it detects, what it does about it and when its protection is changed. It also keeps text support logs that name processes it worked for, with their PID. An analyst uses both for one question: **which file or process did Defender see on this host, when, and was Defender switched off or told to ignore a path**.

## Where it lives

| Source | Location | Exists when |
|--------|----------|-------------|
| `Microsoft-Windows-Windows Defender/Operational` | `C:\Windows\System32\winevt\Logs\Microsoft-Windows-Windows Defender%4Operational.evtx` | Defender Antivirus is running. No audit policy is needed |
| Support logs | `C:\ProgramData\Microsoft\Windows Defender\Support\MPLog-*.log` and `MPDetection-*.log` | Defender Antivirus is running |

The support logs are text files, UTF-16 on most builds. They are not event logs: clearing the event log channel does not touch them.

## What it records

| Event | Meaning | Fields that matter |
|-------|---------|--------------------|
| 1116 | The antimalware platform detected malware | `Threat Name`, `Category Name`, `Path`, `Process Name`, `Detection User`, `Action Name` |
| 1117 | The platform performed an action on the threat | The same, with the action taken (quarantine, remove) |
| 1118 / 1119 | The action failed / failed with a critical error | `Threat Name`, `Path` |
| 1006 / 1007 / 1008 | Older form of the same three facts: malware found, action performed, action failed | `Threat Name`, `Path` |
| 1015 | Suspicious behaviour detected | `Threat Name`, `Process Name`, `Path` |
| 5001 | Real-time protection was disabled | None needed |
| 5007 | The configuration changed | `Old Value`, `New Value` (registry path and data) |

How to read them:

- **`Path`** is what was detected. A file appears as `file:_C:\Users\alice\Downloads\tool.exe`.
- **`Process Name`** is the process through which Defender met the threat. For a file detected while a folder is browsed it is `explorer.exe`. It is not the detected file.
- **5007 with an exclusion**: the new value is a registry path under `HKLM\SOFTWARE\Microsoft\Windows Defender\Exclusions\`. `...\Exclusions\Paths\C:\TOOLS = 0x0` means Defender no longer scans `C:\TOOLS`.

The MPLog files hold many kinds of lines. Three are useful for execution:

- **Lines with `ProcessImageName:`**. Defender reports the scanning work it did on behalf of a process: image path, `Pid`, and the figures `TotalTime`, `Count` and `EstimatedImpact`.
- **Blocks between `BEGIN BM telemetry` and `END BM telemetry`**. A behaviour-monitoring report about one process: `ImagePath`, `ProcessID`, `ProcessCreationTime`, the name of the report and its signature id.
- **Detection lines** (they start with `DETECTION` or contain `Threat Name`), with the threat and the `file:` path.

## What you can state and what you cannot

You can state:

- A file with that path was on the host and Defender identified it as that threat at that time (1116, 1006).
- Defender removed or quarantined it, or failed to (1117, 1118, 1119).
- A process with that image path and PID was running (MPLog `ProcessImageName` line, behaviour-monitoring block). This holds even when nothing was detected.
- Real-time protection was disabled, or an exclusion was added, at that time (5001, 5007).

You cannot state:

- **That a detected file ran.** A 1116 on a file proves the file was there and was scanned. Execution needs another source, or a 1015, which is about the behaviour of a process.
- **That a file was clean** because there is no detection. Check 5001 and 5007 first: with protection off or the folder excluded, there is nothing to log.
- **That a process did not run** because MPLog does not name it. MPLog names only the processes that appear in those lines.
- **That a behaviour-monitoring block is a detection.** It is telemetry about a process. It does not say the process is malicious.

Retention: the Operational channel overwrites its oldest events when full, and clearing it leaves event 104 in the System log. The MPLog files stay in the `Support` folder as separate files. If Defender Antivirus is not the active antivirus on the host, there are no detections to read.

## Worked example

Real rows from the public EVTX-to-MITRE-Attack collection, as caarea writes them. Columns shown: `timestamp`, `artifact`, `processname`, `subject_username`, `commandline`.

| timestamp | artifact | processname | subject_username | commandline |
|-----------|----------|-------------|------------------|-------------|
| `2020-12-11T12:28:01.566292Z` | `evtx:defender:1116` | `C:\Windows\explorer.exe` | `OFFSEC\admmig` | `Defender detection: HackTool:Win32/Mimikatz.D [Tool] file:_C:\Users\admmig\Documents\mimikatz.exe -> Not Applicable` |
| `2020-12-11T12:28:44.271182Z` | `evtx:defender:1117` | `C:\Windows\explorer.exe` | `OFFSEC\admmig` | `Defender action: HackTool:Win32/Mimikatz.D [Tool] file:_C:\Users\admmig\Documents\mimikatz.exe -> Quarantine` |
| `2020-12-16T08:44:27.222824Z` | `evtx:defender:5007` | | `NT AUTHORITY\SYSTEM` | `Defender setting changed: (none) -> HKLM\SOFTWARE\Microsoft\Windows Defender\Exclusions\Paths\C:\TOOLS\mimikatz = 0x0` |

- Rows 1 and 2: `mimikatz.exe` was in the Documents folder of `admmig` and was quarantined 43 seconds after the detection. `processname` is `explorer.exe`: the rows do not show `mimikatz.exe` running.
- Row 3, five days later: an exclusion for `C:\TOOLS\mimikatz` is added. The old value is `(none)`, so the entry is new. From this moment a missing detection in that folder means nothing.

Two MPLog rows about one process, with invented values (host `WS01`):

```text
timestamp                    artifact                processname             pid   commandline
2026-03-10T08:59:40.511000Z  defender:mplog:bm       C:\Users\Public\rc.exe  4242  Defender behaviour-monitoring telemetry: Behavior:Win32/Example.A | signature 1234567890 | session 1 | reported 03-10-2026 10:01:30 (local)
2026-03-10T09:01:02.123000Z  defender:mplog:process  C:\Users\Public\rc.exe  4242  Defender scanned on behalf of process: impact 2% total 15 count 3
```

The first row is dated with the `ProcessCreationTime` of the block: `rc.exe`, PID 4242, started at 08:59:40 UTC. The time at which Defender wrote the report is inside the text, in the local time of the host. The second row is dated with the time of its log line: the process was running at 09:01:02.

## How caarea reads it

`artifact` values: `evtx:defender:<id>` for 1006, 1007, 1008, 1015, 1116, 1117, 1118, 1119, 5001 and 5007; and from the support logs `defender:mplog:process`, `defender:mplog:bm` and `defender:detection`.

- Events: `processname` = `Process Name`, `subject_username` = `Detection User` (the account of the event when that field is empty). `commandline` is a sentence with the threat, the category in brackets, the path and the action after `->`.
- `defender:mplog:process`: one row per `ProcessImageName` line, with the PID.
- `defender:mplog:bm`: one row per block that names an image. The time is the `ProcessCreationTime`; when the block has none, the time of the log line before it.
- `defender:detection`: one row per detection line. `processname` is the path after `file:` and `commandline` is the whole line.
- In all of them `parentprocessname` is the fixed text `MsMpEng.exe`. It is a label, not a parent read from the evidence.

```bash
caarea -d <folder> -o timeline.csv
```

More in [caarea: what ran on that machine](/en/tools/caarea-execution/).

## Quick reference

| Item | Value |
|------|-------|
| Log | `Microsoft-Windows-Windows Defender%4Operational.evtx` |
| Detection / action | 1116 / 1117 (older: 1006 / 1007) |
| Action failed | 1118, 1119 (older: 1008) |
| Behaviour | 1015 |
| Protection off / setting changed | 5001 / 5007 (exclusions under `...\Windows Defender\Exclusions\`) |
| Support logs | `C:\ProgramData\Microsoft\Windows Defender\Support\MPLog-*.log`, `MPDetection-*.log` |
| A detection is not an execution | `Process Name` is the process that touched the file |
| caarea `artifact` | `evtx:defender:<id>`, `defender:mplog:process`, `defender:mplog:bm`, `defender:detection` |
