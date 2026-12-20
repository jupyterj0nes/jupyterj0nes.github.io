---
layout: post
title: "Windows Timeline (ActivitiesCache.db): applications opened and time in focus"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 100
lang: en
ref: windows-timeline-activitiescache
tags: [windows, timeline, execution, artifacts]
description: "Reference page for the Windows Timeline database ActivitiesCache.db: where it is, the columns that matter, the activity types, what the times mean and what a row proves."
comments: true
---

Windows Timeline is the activity history of a user account. Windows records which application the user opened, with which document or address, and how long the application was in the foreground. It keeps this in a SQLite database. The question it answers is: **which applications did this account use interactively, with which content, and for how long?**

## Where it lives

```
C:\Users\<user>\AppData\Local\ConnectedDevicesPlatform\<account folder>\ActivitiesCache.db
C:\Users\<user>\AppData\Local\ConnectedDevicesPlatform\<account folder>\ActivitiesCache.db-wal
C:\Users\<user>\AppData\Local\ConnectedDevicesPlatform\<account folder>\ActivitiesCache.db-shm
```

The database exists from Windows 10 version 1803. The `<account folder>` depends on the kind of account. For a local account it is `L.<user>`. For a Microsoft account or a work account it is an identifier of that account. One profile can have more than one folder.

Collect the `-wal` file with the database. SQLite writes the newest changes to the write-ahead log first; without it you lose the most recent activity.

## What it records

The main table is `Activity`. A second table, `ActivityOperation`, holds changes that are queued to be synchronised; it can still hold rows that are no longer in `Activity`.

| Column | Meaning |
|--------|---------|
| `Id` | Identifier of the activity |
| `AppId` | JSON list that names the application in several forms. The form `x_exe_path` is the path of the executable; `packageId` is the package of a Store app |
| `ActivityType` | Kind of activity, a number (see below) |
| `StartTime` | Start of the activity. Unix time in seconds, UTC |
| `EndTime` | End of the activity, same format. It can be 0 |
| `Payload` | JSON with the details: `displayText`, `appDisplayName`, `contentUri`, `activationUri`, `activeDurationSeconds` |

Activity types used here:

| `ActivityType` | Meaning |
|----------------|---------|
| 5 | The user opened an application or a document |
| 6 | The application was in focus; `activeDurationSeconds` in the payload is the time in focus |
| 10 | Content was copied to the clipboard |
| 16 | Copy or paste action |

The path in `AppId` often starts with a known-folder GUID instead of a drive letter. `{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\notepad.exe` is `notepad.exe` in `System32`.

## What you can state and what you cannot

You can state:

- The account used that application interactively. A type 5 or type 6 row means a window that the user opened or had in front. This is evidence of execution **and** of a person using the program.
- When the activity started and, with type 6, how many seconds the application was in focus.
- Which document or address was opened, when the payload has `displayText` or `contentUri`.

You cannot state:

- Anything about programs with no window: services, scheduled tasks, console tools started by another process. Timeline does not see them.
- That the activity happened on this host, without checking. When the account synchronises its activity history, the database can hold activities from other devices of the same account.
- The command line or the parent process.

What affects it:

- Retention is about 30 days. Older activities are removed.
- The user can turn the activity history off, and can clear it, from the privacy settings of Windows. A group policy can disable it for the whole host.
- The file belongs to the user. A process of that user can delete it.
- The database can be empty or missing. That does not mean the user did nothing.

## Worked example

Three rows as caarea writes them (invented values):

```csv
"2026-11-03T09:21:40.000000Z","WS01","timeline:activity",0,"live","","","{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\notepad.exe","","alice","",0,"Timeline: opened passwords.txt app Notepad account L.alice","Users/alice/AppData/Local/ConnectedDevicesPlatform/L.alice/ActivitiesCache.db",,,,,
"2026-11-03T09:21:40.000000Z","WS01","timeline:focus",0,"live","","","{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\notepad.exe","","alice","",0,"Timeline: in focus for 185 s (until 2026-11-03T09:24:45.000000Z) account L.alice","Users/alice/AppData/Local/ConnectedDevicesPlatform/L.alice/ActivitiesCache.db",,,,,
"2026-11-03T09:26:02.000000Z","WS01","timeline:activity",0,"live","","","C:\Users\alice\AppData\Local\Temp\update.exe","","alice","",0,"Timeline: opened [from ActivityOperation] account L.alice","Users/alice/AppData/Local/ConnectedDevicesPlatform/L.alice/ActivitiesCache.db",,,,,
```

How to read them:

- First row. Type 5. At 09:21:40 UTC, in alice's local account, Notepad opened `passwords.txt`. The text after `opened` is the `displayText` of the payload; `app Notepad` is `appDisplayName`.
- Second row. Type 6, same start. Notepad was in focus for 185 seconds, until 09:24:45. alice had that file on screen for three minutes.
- Third row. Type 5 again. `update.exe` from alice's Temp folder was opened at 09:26:02. `[from ActivityOperation]` means the row was read from the queue table, not from `Activity`. The payload had no text, so nothing follows `opened`.
- `account L.alice` is the name of the folder that holds the database. `L.` means a local account.
- `subject_username` comes from the profile path. The times have no fraction: the database stores whole seconds.

## How caarea reads it

[caarea](/en/tools/caarea-execution/) recognises the file by its name, `ActivitiesCache.db`. It copies the database and its `-wal` file to a temporary folder and opens the copy, so the evidence is not modified. It reads `Activity` and `ActivityOperation` and writes:

| `artifact` | `ActivityType` | `commandline` |
|------------|----------------|---------------|
| `timeline:activity` | 5 | `Timeline: opened` and, when present, display text, `content`, `via`, `app` |
| `timeline:focus` | 6 | `Timeline: in focus for N s (until <end>)` |
| `timeline:clipboard` | 10, 16 | `Timeline: clipboard content copied` or `Timeline: copy / paste` |
| `timeline:activity` | Other types | `Timeline: activity type N`. Only when the application is a path or ends in `.exe` |

The row time is `StartTime`. Rows with no start time or no application name are skipped. The same activity found in both tables is written once. The application goes in `processname`, in the executable-path form when `AppId` has one.

```bash
caarea -d <folder> -o timeline.csv
```

## Quick reference

| Item | Value |
|------|-------|
| File | `%LOCALAPPDATA%\ConnectedDevicesPlatform\<account folder>\ActivitiesCache.db` (+ `-wal`) |
| Format | SQLite |
| Available from | Windows 10 version 1803 |
| Tables | `Activity`, `ActivityOperation` |
| Timestamp | `StartTime`, Unix seconds, UTC |
| Retention | About 30 days |
| Proves | Interactive use of an application by the account |
| Does not see | Services, tasks, programs with no window |
| caarea `artifact` | `timeline:activity`, `timeline:focus`, `timeline:clipboard` |
