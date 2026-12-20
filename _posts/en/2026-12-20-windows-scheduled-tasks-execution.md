---
layout: post
title: "Scheduled Tasks as Execution: 4698, the TaskScheduler Log, TaskCache and the Task XML"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 150
lang: en
ref: windows-scheduled-tasks-execution
tags: [windows, scheduled-tasks, execution, artifacts]
description: "Reference page for scheduled tasks as an execution artifact: Security 4698-4702, the TaskScheduler Operational log, the TaskCache registry keys and the task XML files, and how caarea writes each one."
comments: true
---

A scheduled task is a definition that tells the Task Scheduler service to run a program when a trigger fires: a time, a logon, a boot, an event. Attackers use tasks to run a command once on a remote host and to run it again after every reboot. Four sources describe a task. Together they answer: **which task existed, what it runs, who created it and whether it ran**.

## Where it lives

| Source | Location | Exists when |
|--------|----------|-------------|
| Security 4698-4702 | `Security.evtx` | Audit subcategory **Audit Other Object Access Events** is set to Success |
| `Microsoft-Windows-TaskScheduler/Operational` | `Microsoft-Windows-TaskScheduler%4Operational.evtx` | The channel is enabled. When it is disabled, none of its events exist |
| TaskCache registry | `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Schedule\TaskCache` (file `C:\Windows\System32\config\SOFTWARE`) | Always, while the task exists |
| Task XML | `C:\Windows\System32\Tasks\<task path>` (no extension) | Always, while the task exists |

## What it records

Security log. The subject is the account that made the change:

| Event | Meaning | Fields that matter |
|-------|---------|--------------------|
| 4698 | Task created | `TaskName`, `TaskContent` (the full XML of the task) |
| 4699 | Task deleted | `TaskName` |
| 4700 / 4701 | Task enabled / disabled | `TaskName` |
| 4702 | Task updated | `TaskName`, `TaskContentNew` |

TaskScheduler Operational log:

| Event | Meaning |
|-------|---------|
| 106 | Task registered (with the user) |
| 140 / 141 / 142 | Task updated / deleted / disabled |
| 107 / 108 | Triggered by the schedule / by an event |
| 118 / 119 | Triggered at system start / at logon |
| 110 | Run by a user on demand |
| 100 / 102 | Task started / task completed |
| 129 | Process created for the task: path of the program and its PID |
| 200 / 201 | Action started / action completed, with the result code |

Registry and file:

- **`TaskCache\Tree\<task path>`** has one key per task, with the `Id` (a GUID) and the `SD` value (the security descriptor).
- **`TaskCache\Tasks\{GUID}`** holds `Path`, `Actions` (binary), `Triggers`, `Author`, and `DynamicInfo` with the registration time and the last start time.
- **The XML file** holds the same definition as text: `Author`, `Date`, the principal (`UserId`, `RunLevel`), the triggers and each action (`Exec` with `Command` and `Arguments`, or `ComHandler` with a `ClassId`).

## What you can state and what you cannot

You can state:

- A task was created, by which account, and its exact command (4698 includes the XML, so the command survives the deletion of the task).
- The program of the task was launched, with its PID (129), and how the action ended (201).
- The last time a task that still exists was started (`DynamicInfo`).

You cannot state:

- **That a task ran** because it was created. Creation and execution are different events. Look for 129, 200 or 201, for the last start time in the registry, or for a process-creation event.
- **Every run** from the registry. `DynamicInfo` keeps only the last start.
- **When the task was created** from the XML file time. The modification time of the file is its last change. The `Date` inside the XML is local time and is written by whoever defines the task.
- **That no task existed** because the file and the keys are absent. Deleting a task removes both. The 4699 and the 141 remain in the logs.

One technique to know: removing the `SD` value of the task's key under `Tree` hides the task from `schtasks /query` and from the Task Scheduler console. The task definition stays in the registry. Microsoft documented this in its analysis of the Tarrask malware. Read the registry and the XML folder directly; do not rely on the output of the live tools.

Tools that run one command remotely through a task leave a pair: a 4698 and a 4699 for the same task name, less than a second apart, with a random name and a command that redirects its output to a file.

## Worked example

Real rows from the public EVTX-ATTACK-SAMPLES and EVTX-to-MITRE-Attack collections, as caarea writes them. Columns shown: `timestamp`, `artifact`, `processname`, `subject_username`, `commandline`.

| timestamp | artifact | processname | subject_username | commandline |
|-----------|----------|-------------|------------------|-------------|
| `2019-03-19T00:02:04.319945Z` | `evtx:4698` | `\CYAlyNSS` | `EXAMPLE\Administrator` | `cmd.exe /C tasklist > %windir%\Temp\CYAlyNSS.tmp 2>&1` |
| `2019-03-19T00:02:04.351252Z` | `evtx:4699` | `\CYAlyNSS` | `EXAMPLE\Administrator` | `Scheduled task deleted: \CYAlyNSS -> cmd.exe /C tasklist > %windir%\Temp\CYAlyNSS.tmp 2>&1` |
| `2021-04-21T13:30:00.589460Z` | `evtx:4698` | `\eviltask` | `OFFSEC\admmig` | `C:\tools\shell.cmd` |

- Rows 1 and 2: the task lives 31 milliseconds. The command runs `tasklist` and writes the result to a file named after the task. This is the remote one-command pattern.
- Row 3: a task that stays. `commandline` is the command that caarea took out of the XML inside the event.

The Operational log of one run, with invented values (host `WS01`, user `alice`):

| timestamp | artifact | processname | pid | commandline |
|-----------|----------|-------------|-----|-------------|
| `2026-03-10T10:02:11.104000Z` | `evtx:taskscheduler:106` | `\Updater` | 0 | `Scheduled task registered: \Updater` |
| `2026-03-10T10:05:00.031000Z` | `evtx:taskscheduler:129` | `C:\ProgramData\upd.exe` | 5120 | `Task: \Updater` |
| `2026-03-10T10:05:02.880000Z` | `evtx:taskscheduler:201` | `C:\ProgramData\upd.exe` | 1432 | `Task action completed: \Updater (result 0)` |

Row 2 is the execution: program and PID 5120. In rows 200 and 201 the `pid` column is the `EnginePID` field of the event, so use the 129 row for the PID of the program.

## How caarea reads it

`artifact` values: `evtx:4698`, `evtx:4699`, `evtx:4700`, `evtx:4701`, `evtx:4702`; `evtx:taskscheduler:<id>` for 100, 102, 106, 107, 108, 110, 118, 119, 129, 140, 141, 142, 200 and 201; `registry:tasks:registered`, `registry:tasks:last_start`; `task:xml`.

- 4698: `processname` is the task name and `commandline` is the first command of the XML with its arguments. 4699 to 4702 write `Scheduled task <deleted|enabled|disabled|updated>: <name>`, followed by `-> <command>` when the event carries the XML.
- `registry:tasks:registered` and `registry:tasks:last_start`: one row for each time in `DynamicInfo`. `processname` is the first program of the task and `commandline` is `Task: <path>, Actions: <every command>`.
- `task:xml`: one row per action. The time is the modification time of the file. `subject_username` is the author, `target_username` is the principal, and `commandline` has the task name, the action, the triggers, the `Date` of the XML marked as local, the run level and `DISABLED` when the task is disabled.
- In all these rows `parentprocessname` is a fixed label (`Task Scheduler`, `taskeng.exe` or `schtasks.exe`). It is not a parent read from the evidence.

```bash
caarea -d <folder> -o timeline.csv --hunt
```

More in [caarea: what ran on that machine](/en/tools/caarea-execution/).

## Quick reference

| Item | Value |
|------|-------|
| Created / deleted / updated | Security 4698 / 4699 / 4702 (needs audit policy); Operational 106 / 141 / 140 |
| Executed | Operational 129 (program and PID), 200, 201 |
| Command of a deleted task | `TaskContent` of 4698 |
| Registry | `SOFTWARE\Microsoft\Windows NT\CurrentVersion\Schedule\TaskCache\Tree` and `\Tasks` |
| Files | `C:\Windows\System32\Tasks\` |
| Last run only | `DynamicInfo` in the registry |
| caarea `artifact` | `evtx:4698` to `evtx:4702`, `evtx:taskscheduler:<id>`, `registry:tasks:registered`, `registry:tasks:last_start`, `task:xml` |
