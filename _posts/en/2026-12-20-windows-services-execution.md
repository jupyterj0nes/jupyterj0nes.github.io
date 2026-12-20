---
layout: post
title: "Windows Services as Execution: 7045, 4697 and the Services Key"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 140
lang: en
ref: windows-services-execution
tags: [windows, services, execution, artifacts]
description: "Reference page for services as an execution artifact: System 7045, Security 4697, the service state and failure events, the Services registry key and what PsExec-style tools leave behind."
comments: true
---

A Windows service is a program that the Service Control Manager (`services.exe`) starts, usually as `LocalSystem`. Installing a service and starting it is a way to run a command with the highest privileges, locally or on a remote host. The events and the registry key of this page answer one question: **which service was installed on this host, which program does it run, and did it start**.

## Where it lives

| Source | Location | Exists when |
|--------|----------|-------------|
| System log, provider `Service Control Manager` | `C:\Windows\System32\winevt\Logs\System.evtx` | Always. 7045 needs no setting |
| Security log, event 4697 | `Security.evtx` | Audit subcategory **Audit Security System Extension** is set to Success |
| Registry | `HKLM\SYSTEM\CurrentControlSet\Services\<name>` (file `C:\Windows\System32\config\SYSTEM`) | Always, while the service exists |

## What it records

| Event | Log | Meaning | Fields that matter |
|-------|-----|---------|--------------------|
| 7045 | System | A service was installed | `ServiceName`, `ImagePath`, `ServiceType`, `StartType`, `AccountName` |
| 4697 | Security | A service was installed | `ServiceName`, `ServiceFileName`, `ServiceAccount`, and the **subject**: the account that installed it |
| 7036 | System | A service entered the running or the stopped state | Service name, state |
| 7034 | System | A service terminated unexpectedly | Service name, how many times |
| 7031 | System | A service terminated unexpectedly, and the recovery action taken | Service name, count, action |
| 7000 | System | A service failed to start | Service name, error |
| 7009 | System | A service did not answer the start request before the timeout | Service name, timeout in ms |
| 7040 | System | The start type of a service changed | Service name, old and new start type |

The difference between the two installation events: 7045 gives the account the service **runs as**. 4697 also gives the account that **created** it.

In the registry, each service is a key with these values:

- **`ImagePath`**: the program and its arguments. This is what runs.
- **`Parameters\ServiceDll`**: for a service hosted in `svchost.exe`, `ImagePath` is only `svchost.exe -k <group>`. The code that runs is the DLL named here.
- `DisplayName`, `Start`, `Type`, `ObjectName` (the account).

The key has a last write time. It is the last time the key changed, which is not always the day the service was created.

## What remote execution tools leave

PsExec copies `PSEXESVC.exe` to `C:\Windows` on the target, installs a service named `PSEXESVC` that runs it, and removes the service at the end. The target logs a 7045 with `ImagePath` = `%SystemRoot%\PSEXESVC.exe`.

Other tools do not copy a binary. They install a service whose image **is the command**: `%COMSPEC% /Q /c <command>`. `cmd.exe` runs the command and exits. It never answers the Service Control Manager as a real service does, so 30 seconds later the System log gets a 7009 and a 7000 for that service. The command has already run. A 7045 with `%COMSPEC%` or `cmd.exe /c` in `ImagePath`, a random service name and a 7009 after it is this technique.

## What you can state and what you cannot

You can state:

- A service with that name and that program was installed at that time (7045), and by which account (4697).
- The service started or stopped (7036), or the start failed (7000, 7009).

You cannot state:

- **That the program ran** from 7045 alone. 7045 is the installation. Look for the 7036, the 7009 or a process-creation event.
- **Who installed it** from 7045. `AccountName` is the account the service runs as.
- **When the service was created** from the registry key alone.
- **That a service never existed** because its key is absent. Deleting the service deletes the key. The 7045 stays in the System log.

Retention: the System log overwrites its oldest events when it is full. Clearing it writes event 104; clearing Security writes 1102.

## Worked example

Real rows from the public EVTX-to-MITRE-Attack collection, as caarea writes them. Columns shown: `timestamp`, `artifact`, `processname`, `subject_username`, `target_username`, `commandline`.

| timestamp | artifact | processname | subject_username | target_username | commandline |
|-----------|----------|-------------|------------------|-----------------|-------------|
| `2021-12-13T12:55:45.250084Z` | `evtx:7045` | `BTOBTO` | `LocalSystem` | `demand start` | `%COMSPEC% /Q /c echo cd  ^> \\127.0.0.1\C$\__output 2^>^&1 > %TEMP%\execute.bat & %COMSPEC% /Q /c %TEMP%\execute.bat & del %TEMP%\execute.bat` |
| `2021-12-13T12:55:45.250905Z` | `evtx:4697` | `BTOBTO` | `OFFSEC\admmig` | `LocalSystem` | (the same) |
| `2021-10-25T12:08:13.536985Z` | `evtx:7009` | `gdKhvCScykzNFZKd` | | | `Service did not answer the start request within 30000 ms` |
| `2021-04-21T09:40:32.363393Z` | `evtx:4697` | `PSEXESVC` | `OFFSEC\admmig` | `LocalSystem` | `%SystemRoot%\PSEXESVC.exe` |
| `2021-04-21T09:40:32.501669Z` | `evtx:5145` | `PSEXESVC` | `OFFSEC\admmig` | | `Pipe PSEXESVC opened over SMB from 10.23.42.22: PsExec's service` |

- Rows 1 and 2 are one installation seen by two logs. The image is a command: it writes the output of `cd` to a file on the `C$` share. Only row 2 names the account that did it, `OFFSEC\admmig`. With `--hunt`, both rows are `significant`: `rule CMD-SERVICE-COMMAND (high): a new service whose program is a command line`.
- Row 3 is the timeout of a service with a random name, on another host.
- Rows 4 and 5 are a PsExec run on the target: the service is installed, and 138 milliseconds later its pipe is opened from `10.23.42.22`. That address is the host the command came from.

Note the columns: in a 7045 row, `subject_username` is the account the service runs as and `target_username` holds the start type. In a 4697 row, `subject_username` is the installer and `target_username` is the service account.

## How caarea reads it

`artifact` values: `evtx:7045`, `evtx:4697`, `evtx:7034`, `evtx:7036`, `evtx:7000`, `evtx:7009`, `evtx:7031`, `evtx:7040` and `registry:services`.

- 7045 and 4697: `processname` is the service name and `commandline` is the image path. `parentprocessname` is the fixed text `services.exe`.
- 7040 is kept only when the old or the new start type is `disabled`.
- `registry:services`: one row per service key that has an `ImagePath` or a `ServiceDll`. The time is the last write time of the key. `processname` is the `ImagePath` (the `ServiceDll` when there is no `ImagePath`) and `commandline` is `Service: <name>, Display: <display name>, Dll: <ServiceDll>`.

```bash
caarea -d <folder> -o timeline.csv --hunt
```

More in [caarea: what ran on that machine](/en/tools/caarea-execution/).

## Quick reference

| Item | Value |
|------|-------|
| Installed | System 7045 (default), Security 4697 (needs audit policy) |
| Who installed it | Only 4697 |
| Started / stopped | 7036 |
| Failed | 7000, 7009, 7031, 7034 |
| Registry | `SYSTEM\CurrentControlSet\Services\<name>`: `ImagePath`, `Parameters\ServiceDll` |
| Command as a service | `ImagePath` with `%COMSPEC% /c` or `cmd.exe /c`, then 7009 |
| PsExec | Service `PSEXESVC`, `C:\Windows\PSEXESVC.exe` |
| caarea `artifact` | `evtx:7045`, `evtx:4697`, `evtx:7034`, `evtx:7036`, `evtx:7000`, `evtx:7009`, `evtx:7031`, `evtx:7040`, `registry:services` |
