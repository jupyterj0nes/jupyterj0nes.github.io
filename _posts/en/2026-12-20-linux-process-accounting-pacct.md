---
layout: post
title: "Process accounting (pacct): one record per finished process"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 330
lang: en
ref: linux-process-accounting-pacct
tags: [linux, pacct, execution, artifacts]
description: "Linux process accounting: where the pacct file is, the fields of an acct_v3 record, what the AFORK, ASU, ACORE and AXSIG flags mean, why there are no arguments and no path, and how caarea reads it."
comments: true
---

Process accounting is a kernel feature. When it is on, the kernel appends a fixed-size record to a file each time a process ends. It answers one question: **which commands ran on this host, as which user id, with which PID and parent PID, starting when**. It covers every process, including the ones started by scripts, cron and services. It gives the command name only: no arguments and no path.

## Where it lives

| Distribution | Package | File |
|--------------|---------|------|
| Debian, Ubuntu | `acct` | `/var/log/account/pacct` |
| RHEL family | `psacct` | `/var/account/pacct` |

It is not installed by default. The package installs a service that runs `accton <file>`, which tells the kernel to start writing. If the package was never installed, the file does not exist. Check for it early: when it exists it lists every process that finished while accounting was on.

The file is binary. On a live system it is read with `lastcomm` and `sa`, and `dump-acct` prints the raw records.

## What it records

Current kernels write `struct acct_v3`, 64 bytes per record:

| Field | Size | Meaning |
|-------|------|---------|
| `ac_flag` | 1 byte | Flags, see below |
| `ac_version` | 1 byte | `3` for this layout |
| `ac_tty` | 2 bytes | Controlling terminal, as a device number |
| `ac_exitcode` | 4 bytes | Exit code |
| `ac_uid`, `ac_gid` | 4 + 4 bytes | User id and group id, numeric |
| `ac_pid`, `ac_ppid` | 4 + 4 bytes | Process id and parent process id |
| `ac_btime` | 4 bytes | Creation time of the process, seconds since 1970, **UTC** |
| `ac_etime` | 4 bytes | Elapsed time |
| `ac_utime`, `ac_stime`, `ac_mem`, `ac_io`, `ac_rw`, `ac_minflt`, `ac_majflt`, `ac_swaps` | 2 bytes each | CPU time and resource counters |
| `ac_comm` | 16 bytes | Command name |

The flags in `ac_flag`:

| Flag | Value | Meaning |
|------|-------|---------|
| `AFORK` | `0x01` | The process was created with fork and never called exec. It ran the code of its parent, and `ac_comm` is the parent's name |
| `ASU` | `0x02` | The process used superuser privileges |
| `ACORE` | `0x08` | The process dumped core |
| `AXSIG` | `0x10` | The process was killed by a signal |

Two facts about time and name:

- The record is written when the process **ends**, but `ac_btime` is when it **started**. Records are in the file in order of end; a timeline orders them by start. The precision is one second.
- `ac_comm` is the kernel's command name of the process. The kernel keeps at most 15 characters of it, so a longer name is cut. A process can change its own name.

## What you can state and what you cannot

You can state:

- A process with that command name ran, with that PID and parent PID, under that numeric user id, and it started at that second.
- With `ASU`: it used root privileges. With `ACORE` or `AXSIG`: it ended with a core dump or was killed by a signal.
- Parent and child: `ac_ppid` of one record is `ac_pid` of another. That rebuilds the chain, for example `sshd` → `bash` → `curl`.

You cannot state:

- The arguments. `curl` is all there is; the URL is not recorded.
- The path of the binary. `/usr/bin/curl` and `/tmp/curl` give the same record.
- Anything about a process that is still running. It has no record until it ends. A backdoor that never exits is not in the file.
- The user name. The record has the numeric id; resolve it with `/etc/passwd` of the same host.

Retention: the package rotates the file (`pacct.1`, `pacct.2.gz`...). How many copies are kept depends on the distribution.

What an attacker with root does: `accton off` stops the accounting, or the file is truncated or deleted. A gap in the records during a period with activity in other sources is a finding.

## A worked example

One record of `/var/log/account/pacct` on `web01`, 64 bytes:

```
00000000  02 03 00 88 00 00 00 00  00 00 00 00 00 00 00 00  |................|
00000010  8c 08 00 00 35 08 00 00  2b 91 10 6b 00 00 40 41  |....5...+..k..@A|
00000020  00 00 00 00 00 00 00 00  00 00 00 00 00 00 00 00  |................|
00000030  63 75 72 6c 00 00 00 00  00 00 00 00 00 00 00 00  |curl............|
```

Decoded by hand:

| Offset | Bytes | Field | Value |
|--------|-------|-------|-------|
| `0x00` | `02` | `ac_flag` | `ASU` |
| `0x01` | `03` | `ac_version` | 3 |
| `0x08` | `00 00 00 00` | `ac_uid` | 0 |
| `0x10` | `8c 08 00 00` | `ac_pid` | 2188 |
| `0x14` | `35 08 00 00` | `ac_ppid` | 2101 |
| `0x18` | `2b 91 10 6b` | `ac_btime` | 1796247851 = 2026-12-02 21:44:11 UTC |
| `0x30` | `63 75 72 6c 00...` | `ac_comm` | `curl` |

The row caarea writes:

```csv
"2026-12-02T21:44:11.000000Z","web01","linux:process:pacct",0,"live","root","","curl","PID: 2101","root","",2188,"Command: curl, UID: 0, SuperUser: true, ForkNoExec: false, CoreDump: false, KilledBySignal: false, AcctVersion: 3","var/log/account/pacct",,,,,
```

How to read it:

- `timestamp` is `ac_btime`: the start of the process, not the moment the record was written.
- `processname` is `curl` and nothing else. To know what it downloaded, look for the same PID or the same second in a shell history, in auditd or in the journal.
- `subject_username` is `root` because the uid is 0. Any other uid is written as its number, for example `1001`.
- `target_username` is `root` because the `ASU` flag is set. Without the flag it repeats the subject.
- `parentprocessname` is the parent PID. When the record of PID 2101 is in the timeline too, caarea adds its command name there.
- `ForkNoExec: false` says the process did call exec: `curl` is the program that ran, not an inherited name.

## How caarea reads it

caarea reads the files named `pacct` or `acct` and their rotated copies (`pacct.1`, also compressed with gzip, xz or bzip2). It cuts the file into 64-byte records and decodes each one according to `ac_version`:

- Version 3 (`struct acct_v3`): all the fields above.
- Versions 0 to 2 (the older `struct acct`): the same row, without PID and parent PID, which that layout does not have.

Both byte orders are read. A record with a zero start time or an empty command name gives no row.

| `artifact` | Meaning |
|------------|---------|
| `linux:process:pacct` | One finished process |

```bash
caarea -d <folder> -o timeline.csv
```

The rest of the sources and options are in [caarea: what ran on that machine](/en/tools/caarea-execution/).

## Quick reference

| | |
|---|---|
| **Location** | `/var/log/account/pacct` (Debian, Ubuntu, package `acct`); `/var/account/pacct` (RHEL family, package `psacct`) |
| **Needs** | The package installed and accounting on (`accton`) |
| **Answers** | Command name, uid, PID, parent PID, start second, for every finished process |
| **Time** | `ac_btime`, epoch seconds, UTC: process start |
| **Does not record** | Arguments, path, user name, processes still running |
| **Flags** | `AFORK` 0x01, `ASU` 0x02, `ACORE` 0x08, `AXSIG` 0x10 |
| **Live tools** | `lastcomm`, `sa`, `dump-acct` |
| **caarea `artifact`** | `linux:process:pacct` |
