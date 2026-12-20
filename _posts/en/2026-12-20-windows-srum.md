---
layout: post
title: "SRUM (SRUDB.dat): resource and network usage per application"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 60
lang: en
ref: windows-srum
tags: [windows, srum, execution, artifacts]
description: "Reference page for SRUM: where SRUDB.dat is, the tables for application resource usage, network usage and application timeline, what each timestamp means and what a row proves."
comments: true
---

SRUM (System Resource Usage Monitor) is a Windows component that measures what each application consumes and stores it in a database. The question it answers is: **which application ran under which account, how much CPU and disk it used, and how many bytes it sent and received over the network, hour by hour?**

## Where it lives

```
C:\Windows\System32\sru\SRUDB.dat
```

It exists on Windows 8 and later. The file is an ESE database (Extensible Storage Engine). Between two writes to the database, Windows keeps the newest measurements in the registry, under `HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\SRUM\Extensions`. They reach `SRUDB.dat` about once an hour and at shutdown.

A database copied from a running system, or from a host that was not shut down cleanly, is in a "dirty" state: some pages were not consolidated. It can still be read.

The forensic use of SRUM was documented publicly by Yogesh Khatri.

## What it records

Each kind of measurement is a table whose name is a GUID. This page covers the three tables that caarea reads, plus the table that translates identifiers:

| Table | Content |
|-------|---------|
| `SruDbIdMapTable` | Translates the numeric `AppId` and `UserId` of the other tables into an application name or a user SID |
| `{D10CA2FE-6FCF-4F6D-848E-B2E99266FA89}` | Application resource usage |
| `{973F5D5C-1D90-4944-BE8E-24B94231A174}` | Network data usage |
| `{5C8CF1C7-7257-4F13-B223-970EF5939312}` | Application timeline (Windows 10 version 1709 and later) |

Columns used from each table:

| Table | Column | Meaning |
|-------|--------|---------|
| All | `AppId`, `UserId` | Application and account, through `SruDbIdMapTable` |
| Resource usage | `TimeStamp` | When the record was written. It closes a period of about one hour |
| Resource usage | `ForegroundCycleTime`, `BackgroundCycleTime` | CPU cycles used in the foreground and in the background |
| Resource usage | `ForegroundBytesRead`, `BackgroundBytesRead`, `ForegroundBytesWritten`, `BackgroundBytesWritten` | Bytes read from and written to disk |
| Network usage | `TimeStamp` | When the record was written |
| Network usage | `BytesSent`, `BytesRecvd` | Bytes sent and received by the application in the period |
| Network usage | `InterfaceLuid` | Identifier of the network interface |
| App timeline | `EndTime`, `DurationMS` | End of the measured interval and its length in milliseconds |

Times are in UTC. In the resource and network tables the time is the moment of the write, **not the start of the process**. All the records written in the same pass share the same time.

The application name takes several forms: a full device path (`\Device\HarddiskVolume2\Windows\System32\audiodg.exe`), a service name (`BITS`, `Dhcp`) or a package name.

## What you can state and what you cannot

You can state:

- The application ran in the period that ends at the timestamp. A process must run to use CPU.
- The account it ran under, from the SID.
- How many bytes it read and wrote on disk, and how many it sent and received over the network, in that period. An unknown executable that sends hundreds of megabytes in one hour is a measure of a possible exfiltration.
- With the application timeline: the start and the duration of an interval of activity.

You cannot state:

- The exact minute of the start, from the resource or network tables. You know the period, about one hour.
- The destination of the traffic. SRUM has byte counts, no addresses and no ports.
- The command line, the PID or the parent process.

What affects it:

- Windows keeps a limited history, roughly the last 30 to 60 days depending on the table.
- The last period before an abrupt power-off may be only in the registry and not in the database.
- The file belongs to the system. Deleting or replacing it needs administrator rights.

## Worked example

Three real rows, from the `SRUDB.dat` of the public plaso test data, as caarea writes them:

```csv
"2017-11-05T11:32:00.000000Z","WKS-WIN732BITA","srum:app_resource",0,"live","","","\Device\HarddiskVolume2\Program Files\Windows Defender\NisSrv.exe","","NT AUTHORITY\LOCAL SERVICE","",0,"SRUM resource usage in the hour ending here: CPU cycles fg 4502845087 bg 0, read 184320 bytes, written 147456 bytes","SRUDB.dat",,,,,
"2017-11-05T11:32:00.000000Z","WKS-WIN732BITA","srum:network_usage",0,"live","","","BITS","","NT AUTHORITY\LOCAL SERVICE","",0,"SRUM network usage in the hour ending here: sent 1350 bytes, received 0 bytes (interface 1689399632855040)","SRUDB.dat",,,,,
"2017-12-31T13:09:00.002448Z","WKS-WIN732BITA","srum:app_timeline",0,"live","","","!!svchost.exe!2053/03/09:12:52:42!19aac![netsvcs] [Schedule]","","NT AUTHORITY\SYSTEM","",0,"SRUM app timeline: ran for 3600.0 s (until 2017-12-31T14:09:00.014448Z); flags 17826306","SRUDB.dat",,,,,
```

How to read them:

- First row. `NisSrv.exe` ran as LOCAL SERVICE in the period that ended at 11:32 UTC. It used CPU in the foreground, read 184,320 bytes and wrote 147,456 bytes. The path is in device form: `HarddiskVolume2` is the volume, not a drive letter.
- Second row. Same write time. The BITS service sent 1,350 bytes and received none in that period. To find where they went, use another source (firewall, proxy, Sysmon event 3).
- Third row. Application timeline. The row is placed at the **start** of the interval (13:09:00) and the text gives the duration (3,600 s) and the end (14:09:00). The application name in this table comes in a compound form that starts with the executable name.
- When the identifier has no translation in `SruDbIdMapTable`, the column shows `#` and the number, for example `#2`.

## How caarea reads it

[caarea](/en/tools/caarea-execution/) reads `SRUDB.dat` with its own ESE reader; it does not need the database to be repaired first. It resolves applications and users with `SruDbIdMapTable` and writes:

| `artifact` | Table | Row time |
|------------|-------|----------|
| `srum:app_resource` | Application resource usage | `TimeStamp` |
| `srum:network_usage` | Network data usage | `TimeStamp`. Records with 0 bytes sent and 0 received are skipped |
| `srum:app_timeline` | Application timeline | `EndTime` minus `DurationMS`, that is, the start |

It does not read the network connectivity table or the other SRUM tables.

```bash
caarea -d <folder> -o timeline.csv
```

## Quick reference

| Item | Value |
|------|-------|
| File | `C:\Windows\System32\sru\SRUDB.dat` (ESE database) |
| Available from | Windows 8 |
| Granularity | About one hour per record |
| Timestamp | Write time of the record, UTC (app timeline: end and duration) |
| Proves execution | Yes, in the period; not the exact start |
| User | SID, through `SruDbIdMapTable` |
| Network | Bytes sent and received; no destination |
| caarea `artifact` | `srum:app_resource`, `srum:network_usage`, `srum:app_timeline` |
