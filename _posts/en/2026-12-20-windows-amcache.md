---
layout: post
title: "Amcache.hve: the inventory of executables and their SHA-1"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 30
lang: en
ref: windows-amcache
tags: [windows, amcache, execution, artifacts]
description: "Reference page for Amcache.hve: the two layouts, the fields of a file entry, what the SHA-1 covers, what the timestamp means, and the legacy Syscache.hve."
comments: true
---

`Amcache.hve` is a registry hive where Windows keeps an inventory of the programs, executable files, drivers and devices of the host. For each executable file it stores the path and a SHA-1. The question it answers is: **which executable was at this path, and what was its hash?** It gives you a hash of a file that may no longer exist.

## Where it lives

```
C:\Windows\AppCompat\Programs\Amcache.hve
C:\Windows\AppCompat\Programs\Amcache.hve.LOG1
C:\Windows\AppCompat\Programs\Amcache.hve.LOG2
```

Collect the `.LOG1` and `.LOG2` files with the hive: recent changes can still be only in them.

The hive has two layouts, and one hive can hold both:

| Windows | Keys | Shape |
|---------|------|-------|
| 8 to early Windows 10 | `Root\File\<volume>\<id>` and `Root\Programs\<id>` | Values with numbers as names (`15` is the path, `101` the SHA-1) |
| 10 version 1607 and later | `Root\InventoryApplicationFile`, `Root\InventoryApplication`, `Root\InventoryApplicationShortcut`, `Root\InventoryDriverBinary`, `Root\InventoryDriverPackage`, `Root\InventoryDevicePnp`, `Root\InventoryDeviceContainer` | One key per entry, values with names |

A detailed public study of the format is ANSSI's "Analysis of the AmCache" (Blanche Lagny).

## What it records

Fields of a file entry (`InventoryApplicationFile`):

| Value | Meaning |
|-------|---------|
| `LowerCaseLongPath` | Full path of the file, in lower case |
| `FileId` | `0000` followed by the SHA-1 of the file (40 hexadecimal digits) |
| `Size` | Size of the file |
| `LinkDate` | Link time from the PE header (when the binary was built) |
| `ProgramId` | The program the file belongs to; it matches a key under `InventoryApplication` |
| `Name`, `Publisher`, `Version`, `ProductName` | Data from the version resource of the binary |

In the old layout, a `Root\File` entry has the same kind of data in numbered values: `15` path, `101` SHA-1, `11` last modification time of the file, `12` creation time of the file, `f` link time, `100` program id.

Two points about the SHA-1:

- It is the hash of the file content, so you can search it in threat intelligence sources.
- For large files Windows hashes only the first 31,457,280 bytes (about 30 MB). The hash of a larger file will not match the SHA-1 of the whole file.

Timestamps:

- **Key last write time**: when the inventory wrote or updated the entry. It is not the time of execution.
- `LinkDate`: when the binary was compiled. It comes from the file and can be forged.
- Old layout, values `11` and `12`: times of the file on disk.

## What you can state and what you cannot

You can state:

- A file with that SHA-1 existed at that path on the host.
- Which program (installer or package) Windows related it to.
- That the file was on the host by the time of the key's last write.

You cannot state:

- **That the file was executed.** An entry means Windows inventoried the file. That often happens because the file ran, and it also happens for files that were only present, for example files of an installed program. Confirm execution with Prefetch, BAM, UserAssist or event 4688.
- The time of execution, or how many times it ran.
- Which user ran it. The hive is per host.

What affects it:

- The inventory is written by system tasks, not at the moment a program starts. A file that ran and was deleted quickly may never get an entry.
- An administrator can delete keys or the whole hive. Deleted keys can remain in freed cells of the hive.

## Worked example

Two rows as caarea writes them (invented values):

```csv
"2026-11-03T09:14:02.118456Z","WS01","registry:amcache:file",0,"live","N/A","","c:\users\alice\appdata\local\temp\update.exe","","SYSTEM","",0,"SHA1: 3f2a9c0d5b7e1846a0c4d92e7b5f6138ac01d7e4, Class: file","Windows/AppCompat/Programs/Amcache.hve",,,,,
"2026-11-03T09:14:02.118456Z","WS01","registry:amcache:program",0,"live","N/A","","0000a1b2c3d4e5f60718293a4b5c6d7e8f9000000904","","SYSTEM","",0,"SHA1: N/A, Class: program","Windows/AppCompat/Programs/Amcache.hve",,,,,
```

How to read them:

- First row. `update.exe` in alice's Temp folder has SHA-1 `3f2a9c0d...`. The leading `0000` of `FileId` is already removed. The timestamp is the key's last write time: the inventory recorded the file at 09:14:02. The file was on the host at that time or before. It does not say the file ran at 09:14:02.
- Second row. A program entry. When the entry has no path, `processname` holds the key name. Use these rows to see what was installed; they carry no hash.
- `subject_username` is `SYSTEM` for all Amcache rows: there is no user in this artifact.

Next step with the first row: search the SHA-1 in your intelligence sources, then look for the same path in Prefetch, BAM and the event logs to place the execution in time.

## How caarea reads it

[caarea](/en/tools/caarea-execution/) reads both layouts and replays the transaction logs first. It writes one row per entry. The `artifact` value names the class:

`registry:amcache:file`, `registry:amcache:program`, `registry:amcache:shortcut`, `registry:amcache:driver_binary`, `registry:amcache:driver_package`, `registry:amcache:device_pnp`, `registry:amcache:device_container`.

The row timestamp is the key's last write time for the new layout. For the old `Root\File` layout it is the file's last modification time (value `11`), or its creation time (value `12`) when there is no modification time. Entries recovered from freed cells of the hive carry `:deleted` at the end, for example `registry:amcache:file:deleted`.

```bash
caarea -d <folder> -o timeline.csv
```

## Syscache.hve (Windows 7 / Server 2008 R2)

`Syscache.hve` is in `System Volume Information` on Windows 7 and Server 2008 R2. Each key under `DefaultObjectStore\ObjectTable` describes one executable: `_FileId_` (the `$MFT` reference of the file: entry and sequence number), `_Usn_`, `AeFileID` (`0000` plus the SHA-1) and `AeProgramID`. There is no path. To get the name, look up the entry number in the `$MFT` of the same volume.

caarea writes these rows with `artifact` = `registry:syscache`. The timestamp is the key's last write time. `processname` holds the `$MFT` entry number, and `commandline` holds the SHA-1, the program id and the USN.

## Quick reference

| Item | Value |
|------|-------|
| File | `C:\Windows\AppCompat\Programs\Amcache.hve` (+ `.LOG1`, `.LOG2`) |
| File entries | `Root\InventoryApplicationFile` (new), `Root\File\<volume>\<id>` (old) |
| Hash | SHA-1 in `FileId` after `0000`; first 31,457,280 bytes for large files |
| Timestamp | Key last write = when the entry was written |
| Proves execution | No. It proves presence |
| User | Not recorded |
| caarea `artifact` | `registry:amcache:<class>`, `registry:syscache` |
