---
layout: post
title: "Linux Forensic Artifacts for Lateral Movement"
date: 2026-04-07 11:00:00 +0100
category: artifacts
section: lateral-linux
order: 10
lang: en
ref: artifact-linux-logs
tags: [linux, ssh, lateral-movement, dfir, masstin, logs, utmp, wtmp, btmp, audit, systemd-journal, sssd, active-directory]
description: "Forensic guide to Linux artifacts for detecting lateral movement: /var/log/secure, auth.log, audit.log, systemd-journald binary logs (essential on SSSD + AD hosts), utmp/wtmp/btmp, and lastlog."
comments: true
---

## Lateral movement on Linux goes through SSH

[![SSH logons on the lab's Linux server in the timeline: the account, the source address, the method (public key) and the sshd process of each session.](/assets/images/artifacts/tl-ssh.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/artifacts/tl-ssh.webp)

<p class="video-cap">SSH logons on the lab's Linux server in the timeline: the account, the source address, the method (public key) and the sshd process of each session.</p>

Talk about lateral movement is nearly always talk about Windows: EVTX, Kerberos, PsExec, RDP. But today's enterprise networks are hybrid, and attackers don't stop when the operating system changes. Linux servers, especially those running web services, databases or container infrastructure, are frequent targets.

The primary lateral movement vector on Linux is SSH. Windows has several remote access protocols (RDP, WMI, WinRM, SMB); on Linux nearly all remote access goes through SSH. That simplifies the analysis, but you have to know exactly where to look.

[Masstin](/en/tools/masstin-lateral-movement-rust/) parses Linux logs and puts the SSH activity into the same lateral movement timeline as the Windows artifacts.

Throughout the article you will see upper-case names such as `SSH_FAILED` or `AUDIT_CONNECT` and columns such as `event_id` or `logon_id`. They are the values and columns of the CSV masstin writes, one row per event. They are explained in [masstin's CSV format](/en/tools/masstin-csv-format/).

---

## /var/log/secure and /var/log/auth.log

Authentication events go to one file or the other depending on the distribution:

| File | Distributions |
|------|---------------|
| /var/log/secure | Red Hat, CentOS, Fedora, Rocky Linux |
| /var/log/auth.log | Debian, Ubuntu |

Both contain the same information. Only the path differs.

### Successful SSH logon

A successful SSH logon leaves a line like this:

```
Apr  7 14:23:01 server sshd[12345]: Accepted publickey for admin from 10.0.1.50 port 52341 ssh2
```

| Field | Description |
|-------|-------------|
| Timestamp | Event date and time |
| Hostname | Machine where the logon occurred |
| PID | Process ID of the sshd process managing the session |
| Method | `publickey`, `password`, `keyboard-interactive`, `gssapi-with-mic` (Kerberos) |
| User | Account that logged in |
| Source IP | IP address the connection came from |
| Source port | Client's ephemeral port |

> What points to lateral movement:
> - Logon with `password` from an internal IP that normally uses public key.
> - Direct `root` logon (if `PermitRootLogin` is enabled).
> - Logon from an unrecognized IP or outside business hours.

### Failed SSH logon

```
Apr  7 14:23:05 server sshd[12346]: Failed password for admin from 10.0.1.50 port 52342 ssh2
Apr  7 14:23:06 server sshd[12346]: Failed password for invalid user test from 10.0.1.50 port 52343 ssh2
```

| Pattern | Meaning |
|---------|---------|
| `Failed password for <user>` | Wrong password for existing user |
| `Failed password for invalid user <user>` | User does not exist on the system |
| `Connection closed by <IP> [preauth]` | Connection closed before authentication completed |
| `Too many authentication failures` | Multiple failed attempts: brute force |

> A burst of `Failed password` entries followed by an `Accepted password` indicates a brute force that succeeded.

Masstin writes `Failed <method> for invalid user` lines as `SSH_FAILED`, like any other failure. It expands rsyslog's `message repeated N times: [ ... ]` into N events. The pre-authentication touches (`[preauth]` closes, `Did not receive identification string`) are recorded as `CONNECT` rows with event_id `SSH_PREAUTH`.

### Connection and disconnection events

```
Apr  7 14:23:01 server sshd[12345]: Connection from 10.0.1.50 port 52341
Apr  7 14:45:30 server sshd[12345]: Disconnected from user admin 10.0.1.50 port 52341
Apr  7 14:45:30 server sshd[12345]: pam_unix(sshd:session): session closed for user admin
```

With these events you can work out how long the session lasted and confirm it was closed cleanly. Masstin pairs the `session closed` line with its `Accepted` line by sshd pid and writes one `LOGOFF` row (event_id `LOGOUT`) per closed session, with the pid in `logon_id` on both rows.

---

## /var/log/messages

On Red Hat-based distributions, `/var/log/messages` records general system events, among them some SSH and PAM entries that don't appear in `/var/log/secure`.

| Entry type | Example | Relevance |
|------------|---------|-----------|
| PAM session opened | `pam_unix(sshd:session): session opened for user admin` | Confirms SSH session start |
| PAM session closed | `pam_unix(sshd:session): session closed for user admin` | Confirms session end |
| systemd-logind | `New session 42 of user admin` | Session registered by systemd |
| su/sudo | `admin : TTY=pts/0 ; COMMAND=/bin/bash` | Post-logon privilege escalation |

---

## /var/log/audit/audit.log

The Linux audit subsystem (auditd) gives more detail than the standard logs. It's especially useful when specific rules are configured to monitor SSH and remote access.

### SSH events in audit.log

```
type=USER_AUTH msg=audit(1712502181.123:4567): pid=12345 uid=0 auid=4294967295 ses=4294967295 msg='op=PAM:authentication grantors=pam_unix acct="admin" exe="/usr/sbin/sshd" hostname=10.0.1.50 addr=10.0.1.50 terminal=ssh res=success'
```

| Field | Description |
|-------|-------------|
| type | `USER_AUTH` (authentication), `USER_LOGIN` (logon), `USER_LOGOUT` (logout) |
| pid | sshd process PID |
| acct | Authenticated account |
| exe | Executable that performed the authentication |
| hostname / addr | Source IP |
| res | `success` or `failed` |

The audit record types that matter for lateral movement:

| Audit type | Description |
|-----------|-------------|
| USER_AUTH | PAM authentication result |
| USER_LOGIN | User logon completed |
| USER_LOGOUT | User logout |
| CRED_ACQ | Credentials acquired |
| CRED_DISP | Credentials released |
| USER_ACCT | Account verification (exists, not expired, etc.) |

> Unlike `/var/log/secure`, audit.log uses a structured format with precise Unix timestamps, which makes it easier to line up in time with other artifacts.

Masstin keeps `USER_LOGIN` only (one record per SSH connection; `USER_AUTH` is used as a fallback), drops the audit records of a connection the sshd log already covers (it pairs them by pid) and takes session ends from `USER_END`.

### What a session did on the network: `ses=` and the `connect` records

Windows has the logon ID to know which session did what. Linux has something similar that gets little attention: every login leaves a session identifier in auditd, `ses=`, and the kernel stamps it on every record of every process that hangs from that session.

An audit rule is an instruction that tells auditd which system operations to write down. `connect` is the system call a program makes to open a network connection.

If the machine has an audit rule on `connect` (common in hardening guides), each outgoing connection is left like this:

```
type=SYSCALL msg=audit(1712502493.390:10045): arch=c000003e syscall=42 success=no exit=-115 ... auid=1002 ... ses=7 comm="smbclient" exe="/usr/bin/smbclient" key="netconn"
type=SOCKADDR msg=audit(1712502493.390:10045): saddr=020001BD0A00013C0000000000000000 SADDR={ saddr_fam=inet laddr=10.0.1.60 lport=445 }
```

You do not need to understand every field. From the first line (`SYSCALL`), what matters is the program that connected (`comm`, `exe`) and the session it belongs to (`ses=7`). From the second (`SOCKADDR`), the destination: the part in braces already has the address and the port (`laddr=10.0.1.60 lport=445`), and the hexadecimal `saddr=` is that same data untranslated.

That is the origin machine saying "session 7 connected to 10.0.1.60 on 445". Masstin turns it into an `AUDIT_CONNECT` row, written from the origin, and gives it the `logon_id` of the SSH login of that same session. So when you search for paths by session in the window, that hop is proven: it is no longer that the connection left while the session was open, that session made it.

A few details:

- Only connections from login sessions count (daemons have no `ses`), and only to remote-access ports: 22, 23, 135, 139, 445, 3389, 5900, 5985 and 5986.
- `exit=-115` is not a failure. It is a connection in progress on a non-blocking socket, and it counts.
- Without the rule there is nothing to read. This is it, and it goes in the machine's auditd configuration: `-a always,exit -F arch=b64 -S connect -F a2=16 -k netconn`.

This comes with masstin 1.5.0.

---

## utmp, wtmp and btmp

These are binary files that record user session information. They cannot be read with `cat`: you need tools like `who`, `w`, `last`, `lastb` and `utmpdump`.

### utmp: active sessions

Location: `/var/run/utmp`

Records the sessions open on the system at that moment. This is what the `who` and `w` commands query.

| Field | Description |
|-------|-------------|
| ut_type | Record type (USER_PROCESS, LOGIN_PROCESS, etc.) |
| ut_user | Username |
| ut_line | Terminal (e.g., `pts/0`, `tty1`) |
| ut_host | Source IP or hostname (for remote sessions) |
| ut_time | Event timestamp |

> utmp only contains active sessions. When a session closes, it's removed from utmp and written to wtmp.

### wtmp: session history

Location: `/var/log/wtmp`

Records every logon and logout, and system reboots too. It's a cumulative history.

```bash
last -f /var/log/wtmp
```

Typical output:
```
admin    pts/0        10.0.1.50        Mon Apr  7 14:23 - 14:45  (00:22)
root     pts/1        10.0.1.100       Mon Apr  7 03:15 - 03:17  (00:02)
reboot   system boot  5.14.0-284.el9   Mon Apr  7 00:00
```

| Information | Forensic relevance |
|-------------|-------------------|
| User + source IP | Who connected and from where |
| Terminal | `pts/*` = remote session (SSH/telnet), `tty*` = local console |
| Duration | Session length. Short sessions may be automated |
| Reboots | The `reboot` event indicates system boots |

> Sessions by `root` from internal IPs at 3 AM lasting 2 minutes are highly suspicious.

### btmp: failed logon attempts

Location: `/var/log/btmp`

Records all failed logon attempts. It's the Linux equivalent of Windows Event ID 4625.

```bash
lastb -f /var/log/btmp
```

Typical output:
```
admin    ssh:notty    10.0.1.50        Mon Apr  7 14:22 - 14:22  (00:00)
root     ssh:notty    192.168.1.200    Mon Apr  7 14:22 - 14:22  (00:00)
test     ssh:notty    10.0.1.50        Mon Apr  7 14:22 - 14:22  (00:00)
```

> How to recognise each attack:
> - Multiple entries from the same IP with different users = password spraying.
> - Multiple entries with the same user from the same IP = brute force.
> - Attempts with users like `admin`, `test`, `root`, `oracle` = dictionary attack.

---

## lastlog: last logon per user

Location: `/var/log/lastlog`

Records the date, time and source of the last successful logon for each system user.

```bash
lastlog
```

Typical output:
```
Username         Port     From             Latest
root             pts/1    10.0.1.100       Mon Apr  7 03:15:22 +0100 2026
admin            pts/0    10.0.1.50        Mon Apr  7 14:23:01 +0100 2026
www-data                                   **Never logged in**
```

> If a service account like `www-data` or `postgres` shows a recent logon, it's a strong indicator of compromise, because these accounts normally don't have interactive logons.

---

## systemd-journald binary logs on modern Linux {#systemd-journald-binary-logs--the-missing-half-on-modern-linux}

On Ubuntu 18+, Debian 11+, RHEL 8+ and any distribution where SSSD is enrolled in Active Directory, `/var/log/auth.log` is often nearly empty. The cause is the design, and has nothing to do with retention or rotation: `systemd-journald` captures the stream and `rsyslog` / `syslog-ng` either don't forward SSH events to the text file or aren't installed at all. The real SSH record is in the binary journal, under:

```
/var/log/journal/<machine-id>/system.journal
/var/log/journal/<machine-id>/system@<sequence>.journal
/var/log/journal/<machine-id>/system@<sequence>.journal~   # archived (rotated)
```

Every `.journal` file is a binary database. You do not need to know its insides to follow the article; in case you are curious, these are its parts:
- A header and an arena of `OBJECT_DATA` (fields like `MESSAGE=`, `_COMM=sshd`, `_HOSTNAME=`, `_UID=0`) and `OBJECT_ENTRY` (a log entry pointing to a set of data objects).
- Compact mode (newer `journalctl`), which uses 4-byte offsets instead of 8-byte + hash for a smaller footprint.
- zstd-compressed payloads for large `MESSAGE` fields (default in Ubuntu 22+).

The fields that matter for lateral-movement forensics:

| Field | What it contains |
|-------|-----------------|
| `_COMM` | Command name: `sshd`, `sudo`, `systemd`, etc. Filter on `sshd` to cut noise fast. |
| `SYSLOG_IDENTIFIER` | Syslog-style identifier, usually same as `_COMM` for simple services. |
| `MESSAGE` | The actual log line, e.g. `Accepted publickey for ubuntu from 192.168.10.1 port 41764 ssh2` |
| `_HOSTNAME` | Host that emitted the event. Useful when you've aggregated journals from several machines. |
| `_PID` | sshd PID of the session. |
| `__REALTIME_TIMESTAMP` | Microseconds since Unix epoch. Always present and accurate. |

The log line inside `MESSAGE` is textually identical to what you'd see in `auth.log` on a classic syslog setup:

```
Accepted publickey for ubuntu from 192.168.10.1 port 41764 ssh2: RSA SHA256:/uCIzrTZ...
Failed password for invalid user test from 203.0.113.9 port 43112 ssh2
```

So the same regexes that match `/var/log/auth.log` also match `MESSAGE` from `.journal` files. You only need a reader that can walk the binary format and hand you the `MESSAGE` string.

### What happens on domain-joined Linux

On an Ubuntu server joined to an Active Directory domain via SSSD (`realmd join`, `adcli`...), what the analyst usually finds is this:

```
$ cat /var/log/auth.log | grep sshd
(empty — or just a handful of systemd-logind watching seat messages)

$ sudo journalctl -u ssh --since "-30d" | grep Accepted
Apr 12 18:20:44 LNX01-oldtown sshd[2134]: Accepted publickey for ubuntu from 192.168.10.1 port 41764 ssh2
Apr 12 18:20:53 LNX01-oldtown sshd[2141]: Accepted publickey for ubuntu from 192.168.10.1 port 57200 ssh2
...
```

If you carve `/var/log/auth.log` from an ext4 forensic image and parse it with a classic tool, you'll conclude "nothing happened" and miss 100% of the lateral-movement evidence. A DFIR pipeline that ignores the binary journal on modern Linux leaves out the entire SSH footprint.

Masstin reads it natively: it opens `.journal` and `.journal~` files directly, decodes compact mode and zstd-compressed data objects, filters on `_COMM=sshd` (and `sshd-session`, the per-connection process of OpenSSH 9.8+) and applies the same regexes used on text logs: `Accepted <method>` with any method (`password`, `publickey`, `keyboard-interactive`, `gssapi-with-mic`…) and `Failed <method>`. The implementation is pure Rust, with no `libsystemd` binding, so it also works when you're analysing Linux evidence from a Windows DFIR workstation.

---

## Linux artifact summary

| Artifact | Location | Format | What it records | Reading tool |
|----------|----------|--------|----------------|-------------|
| auth.log / secure | `/var/log/auth.log` (Debian/Ubuntu) or `/var/log/secure` (RHEL) | Text | SSH authentication (successes, failures, connections). Often empty on SSSD + AD hosts | `cat`, `grep` |
| messages | `/var/log/messages` | Text | System events, PAM, systemd | `cat`, `grep` |
| audit.log | `/var/log/audit/audit.log` | Structured text | `USER_LOGIN` / `USER_AUTH` / `USER_END`: detailed authentication auditing, primary SSH signal on Ubuntu + SSSD | `ausearch`, `aureport` |
| systemd-journald | `/var/log/journal/<machine-id>/*.journal[~]` | Binary (zstd-compressed) | All sshd events on modern distros (Ubuntu 18+, RHEL 8+, Debian 11+). It is the real SSH record when `auth.log` is empty | `journalctl --file`, masstin |
| utmp | `/var/run/utmp` | Binary | Active sessions | `who`, `w` |
| wtmp | `/var/log/wtmp` | Binary | Logon/logout history | `last` |
| btmp | `/var/log/btmp` | Binary | Failed logons | `lastb` |
| lastlog | `/var/log/lastlog` | Binary | Last logon per user | `lastlog` |

---

## How masstin parses Linux artifacts

[Masstin](/en/tools/masstin-lateral-movement-rust/) parses Linux authentication logs: text files (`/var/log/auth.log`, `/var/log/secure`, `/var/log/audit/audit.log`), binary accounting (`utmp`/`wtmp`/`btmp`/`lastlog`, rotated `wtmp-YYYYMMDD` / `btmp-YYYYMMDD[.gz]` included) and the systemd-journald binary logs under `/var/log/journal/`. It normalizes every event into the same CSV format it uses for Windows artifacts.

```bash
# Directory with extracted logs
masstin -a parse -d /evidence/var/log/ -o timeline.csv

# Compressed forensic package (auto-extracts, supports passwords)
masstin -a parse -d /evidence/triage_package/ -o timeline.csv
```

![masstin CLI output on Linux logs](/assets/images/masstin_cli_linux.png){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}

The second command points at the folder that holds the compressed package, not at the package: masstin walks the folder and opens the ZIP and `tar.gz` files it finds inside.

Masstin says in its output everything it had to work out: where it got the hostname (`/etc/hostname`, `dmesg` or the syslog header), where it got the year (the logrotate suffix of rotated files, `dpkg.log`, `wtmp` or the file modification date), which time zone it used to convert RFC3164 timestamps to UTC, and which password-protected ZIPs it extracted.

Every closed session yields a `LOGOFF` row (event_id `LOGOUT`) paired with its login by sshd pid. The close can come from wtmp (`DEAD_PROCESS`), pam `session closed`, journald or auditd `USER_END`. `logon_id` carries that pid on every Linux row that has one, and `logon_type` is `SSH` on every Linux row.

The result is lateral movement timelines that cross from one operating system to another: an attacker who goes from a Windows workstation to a Linux server over SSH appears in the same timeline as their RDP or SMB movements.

---

## Distribution compatibility

Linux logs differ by distribution. [Masstin](/en/tools/masstin-lateral-movement-rust/) reads all of these without being told which is which:

| Distribution | Primary source | Format |
|-------------|----------------|--------|
| Debian, Ubuntu (classic rsyslog) | `/var/log/auth.log` | RFC3164 (legacy syslog) |
| RHEL, CentOS, Fedora, Rocky | `/var/log/secure` | RFC3164 (legacy syslog) |
| Any (structured rsyslog export) | Varies | RFC5424 |
| Debian 13 / rsyslog `RSYSLOG_FileFormat` | `/var/log/auth.log` | ISO timestamps (`2026-09-25T10:11:12.123456+02:00 host sshd[1]: ...`). The stamp's own offset is used |
| Ubuntu 18+ / Debian 11+ / RHEL 8+ (stock, no rsyslog) | `/var/log/journal/<id>/*.journal[~]` | Binary (zstd-compressed), parsed directly |
| SSSD + Active Directory (Ubuntu 22, RHEL 9) | `/var/log/journal/` + `/var/log/audit/audit.log` | Binary + structured text |

### Timestamp formats

RFC3164 (most common in practice) uses timestamps without year:

```
Mar 16 08:25:22 app-1 sshd[4894]: Accepted password for user3 from 192.168.126.1 port 61474 ssh2
```

These timestamps lack the year and the time zone. Masstin works out both:

- The year is inferred from sibling files in the same directory, in this order: `dpkg.log` (contains full `YYYY-MM-DD` dates), `wtmp` (epoch timestamps with year), the file modification date and, as a last resort, the current year.
- Rotated files (`secure-20260301`, `auth.log.1.gz`) take the year from their logrotate suffix. A December line in the current, unrotated file is dated the previous year when the inferred year would place it after the file's last write.
- The time zone: RFC3164 stamps are the host's local wall-clock time. Masstin resolves the zone from `/etc/timezone`, `/etc/sysconfig/clock` or `/etc/localtime` and converts them to UTC so they line up with wtmp, audit and journald.

Masstin reports what it inferred and from which source, so the analyst always knows what the timestamps rest on.

It does the same with the hostname: it checks `/etc/hostname`, `dmesg` and `/etc/hosts`, and falls back to taking the hostname from the syslog header itself. All the inferences appear in the output.

RFC5424 (structured syslog) includes full timestamps with timezone:

```
<38>1 2024-03-16T08:25:22+00:00 app-1 sshd 4894 - - Accepted password for user3 from 192.168.126.1 port 61474 ssh2
```

This is the format you get when the systemd journal is exported or when rsyslog is configured with structured output.

### Compressed triage support

Masstin processes compressed Linux triage packages directly. It decompresses ZIP archives recursively, password-protected ones included, trying common forensic passwords (`cyberdefenders.org`, `infected`, `malware`, `password`). When it detects and unlocks a protected archive, it tells the user.

`tar` / `tar.gz` / `tgz` archives are walked too (streamed, only the log files are unpacked), nested in any combination (zip → tar.gz, tar.gz → tar.gz). UAC (Unix-like Artifacts Collector) collections are recognised by their `uac.log` + `[root]/` layout or their `uac-<host>-<os>-<timestamp>` filename and labelled `[TRIAGE: UAC]`, with the hostname taken from the filename or the collected `/etc/hostname`.
