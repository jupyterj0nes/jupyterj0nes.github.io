---
layout: post
title: "WMI as Execution: WMI-Activity 5857-5861, Sysmon 19-21 and the Repository"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 160
lang: en
ref: windows-wmi-execution
tags: [windows, wmi, execution, artifacts]
description: "Reference page for WMI as an execution artifact: the WMI-Activity Operational events, Sysmon 19, 20 and 21, the OBJECTS.DATA repository, and the filter, consumer and binding that make a permanent subscription."
comments: true
---

WMI runs code in two ways. A client can ask it to create a process, locally or on a remote host (`Win32_Process.Create`). An administrator can also register a **permanent event subscription**: WMI then runs a command or a script each time a chosen event happens, and the subscription survives reboots. The sources of this page answer: **was WMI used to run something on this host, and is there a subscription that will run it again**.

## Where it lives

| Source | Location | Exists when |
|--------|----------|-------------|
| `Microsoft-Windows-WMI-Activity/Operational` | `C:\Windows\System32\winevt\Logs\Microsoft-Windows-WMI-Activity%4Operational.evtx` | The channel is enabled |
| Sysmon 19, 20, 21 | `Microsoft-Windows-Sysmon%4Operational.evtx` | Sysmon is installed and its configuration includes WMI events |
| WMI repository | `C:\Windows\System32\wbem\Repository\OBJECTS.DATA` | Always |

## How a permanent subscription works

It has three objects, normally in the namespace `root\subscription`:

1. **`__EventFilter`**: a WQL query that defines the event. Example: `SELECT * FROM Win32_ProcessStartTrace WHERE ProcessName='notepad.exe'`.
2. **A consumer**: what to run. `CommandLineEventConsumer` runs a command line (`CommandLineTemplate`). `ActiveScriptEventConsumer` runs a VBScript or JScript text (`ScriptText`).
3. **`__FilterToConsumerBinding`**: the link between one filter and one consumer. Without the binding nothing runs.

Creating them needs administrator rights. The command of a `CommandLineEventConsumer` is started by `WmiPrvSE.exe`; the script of an `ActiveScriptEventConsumer` runs inside `scrcons.exe`. The three objects are stored in the repository, so they are still there after a reboot.

A process created through `Win32_Process.Create` is also a child of `WmiPrvSE.exe`.

## What it records

| Event | Log | Meaning | Fields that matter |
|-------|-----|---------|--------------------|
| 5857 | WMI-Activity | A provider was loaded | `ProviderName`, `ProviderPath` (the DLL), `HostProcess`, `ProcessID` |
| 5858 | WMI-Activity | An operation ended with an error | `Operation` (the query), `ClientMachine`, `User`, `ClientProcessId`, `ResultCode` |
| 5859 | WMI-Activity | An event subscription became active | Namespace, query |
| 5860 | WMI-Activity | A temporary event consumer was registered | Namespace, query, `User`, PID of the client |
| 5861 | WMI-Activity | A permanent consumer was bound to a filter | `Namespace`, `ESS` (the filter), `CONSUMER`, `PossibleCause` (full text of filter, consumer and binding) |
| 19 | Sysmon | Event filter created, modified or deleted | `Operation`, `User`, `EventNamespace`, `Name`, `Query` |
| 20 | Sysmon | Event consumer created, modified or deleted | `Operation`, `User`, `Name`, `Type`, `Destination` (what it runs) |
| 21 | Sysmon | Filter bound to consumer | `Operation`, `User`, `Consumer`, `Filter` |

## What you can state and what you cannot

You can state:

- A permanent subscription was registered, with its query and the command or script it runs (5861, Sysmon 19-21, repository).
- Which account registered it (Sysmon 19-21).
- A subscription that is in the repository is, or was, configured on this host.

You cannot state:

- **That the consumer fired.** These sources describe the registration. For the execution, look for process-creation events whose parent is `WmiPrvSE.exe`, or for `scrcons.exe` starting.
- **That a WMI query was not made** because there is no 5858. Event 5858 is written for operations that failed.
- **That a subscription is malicious because it exists.** A standard Windows installation has one: the filter `SCM Event Log Filter` bound to the consumer `SCM Event Log Consumer`.
- **The exact time of a repository object.** The repository is not a log. See below how caarea dates it.

Deleting the subscription removes its objects from the live repository. Sysmon logs the deletion (`Operation` = `Deleted`). The 5861 written at registration stays in the log.

Retention: both channels overwrite their oldest events when full. Clearing either one leaves event 104 in the System log.

## Worked example

Real rows from the public EVTX-ATTACK-SAMPLES collection, as caarea writes them. Columns shown: `timestamp`, `artifact`, `processname`, `commandline`. In the four rows, `subject_username` is `IEWIN7\IEUser`.

| timestamp | artifact | processname | commandline |
|-----------|----------|-------------|-------------|
| `2019-05-11T17:58:23.340659Z` | `evtx:sysmon:20` | `c:\Windows\System32\cmd.exe` | `WMI event consumer Created (Command Line): BotConsumer23 runs c:\Windows\System32\cmd.exe` |
| `2019-05-11T17:58:23.418784Z` | `evtx:sysmon:21` | `CommandLineEventConsumer.Name=\"BotConsumer23\` | `WMI filter bound to consumer (Created): __EventFilter.Name=\"BotFilter82\ -> CommandLineEventConsumer.Name=\"BotConsumer23\` |
| `2019-05-11T17:58:39.746909Z` | `evtx:sysmon:19` | `BotFilter82` | `WMI event filter Created: SELECT * FROM __InstanceModificationEvent WITHIN 10 WHERE TargetInstance ISA 'Win32_PerfFormattedData_PerfOS_System' in root\cimv2` |
| `2019-05-11T17:58:54.981284Z` | `evtx:sysmon:19` | `BotFilter82` | `WMI event filter Deleted: SELECT * FROM __InstanceModificationEvent WITHIN 10 WHERE TargetInstance ISA 'Win32_PerfFormattedData_PerfOS_System' in root\cimv2` |

- Row 1 is the consumer: it runs `cmd.exe`. In a row for a command-line consumer, `processname` is the program the consumer runs.
- Row 2 is the binding between `BotFilter82` and `BotConsumer23`.
- Row 3 is the filter. The query polls a performance object every 10 seconds (`WITHIN 10`), so the consumer runs again and again.
- Row 4: the filter is deleted 15 seconds after it was created. The sample also has the `Deleted` rows of the consumer and of the binding.

The rows prove the registration by `IEWIN7\IEUser`. They do not show `cmd.exe` running: that needs process-creation rows with `WmiPrvSE.exe` as parent.

## How caarea reads it

`artifact` values: `evtx:wmi:5857`, `evtx:wmi:5858`, `evtx:wmi:5859`, `evtx:wmi:5860`, `evtx:wmi:5861`; `evtx:sysmon:19`, `evtx:sysmon:20`, `evtx:sysmon:21`; and from the repository `wmi:event_filter`, `wmi:commandline_consumer`, `wmi:script_consumer`, `wmi:binding`.

- 5857: `processname` is the provider DLL and `parentprocessname` is the host process.
- 5858: `processname` is the text `WMI query`, `commandline` is the operation with its result code, `pid` is the client PID and `parentprocessname` holds the client machine.
- 5861: `processname` is the consumer and `commandline` is the full text of the subscription.
- Repository: caarea searches `OBJECTS.DATA` for the four class names in the raw pages, so an instance that was deleted but is still in unused page space is found too. A `wmi:*` row therefore does not say whether the subscription is still active. The row time is the stamp in the instance record, which is the start of the WMI service before the object was written: the object was written **after** that time. When the record header is not found, the row takes the file time, and `commandline` says which of the two it is. These rows have no user.

```bash
caarea -d <folder> -o timeline.csv --hunt
```

With `--hunt`, the rule `GEN-WMI-EXEC` marks process-creation rows where `WmiPrvSE.exe` started a shell. More in [caarea: what ran on that machine](/en/tools/caarea-execution/).

## Quick reference

| Item | Value |
|------|-------|
| Subscription registered | WMI-Activity 5861; Sysmon 19 (filter), 20 (consumer), 21 (binding) |
| Stored in | `C:\Windows\System32\wbem\Repository\OBJECTS.DATA` |
| Three objects | `__EventFilter`, consumer, `__FilterToConsumerBinding` |
| Consumers that run code | `CommandLineEventConsumer`, `ActiveScriptEventConsumer` |
| Execution itself | Process creation with parent `WmiPrvSE.exe`; `scrcons.exe` starting |
| Stock subscription | `SCM Event Log Filter` / `SCM Event Log Consumer` |
| caarea `artifact` | `evtx:wmi:<id>`, `evtx:sysmon:19` to `:21`, `wmi:event_filter`, `wmi:commandline_consumer`, `wmi:script_consumer`, `wmi:binding` |
