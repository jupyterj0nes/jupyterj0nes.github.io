---
layout: post
title: "Linux context sources: logins, package logs, web access logs, containers and cloud-init"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 350
lang: en
ref: linux-logins-packages-web
tags: [linux, wtmp, packages, weblogs, execution, artifacts]
description: "The Linux sources that surround an execution: utmp, wtmp and btmp, package manager logs, web server access logs read for script execution and command injection, container configuration and cloud-init, and what caarea takes from each."
comments: true
---

Five Linux sources do not record process starts but place them. A login record says who was on which terminal. A package log says when a tool was installed. A web access log says which request reached a server-side script. A container configuration says which command a container started with. The cloud-init log says which commands cloud-init ran on the instance. Together they answer one question: **what was happening on the host around an execution**. This page says where each one is and what can be taken from it.

## Where it lives

| Source | Path | Format |
|--------|------|--------|
| Logins | `/var/log/wtmp` (history), `/var/log/btmp` (failed logins), `/run/utmp` (current sessions) | Binary, 384-byte records |
| Package logs, Debian and Ubuntu | `/var/log/dpkg.log`, `/var/log/apt/history.log` | Text |
| Package logs, RHEL family | `/var/log/dnf.rpm.log`, `/var/log/yum.log` | Text |
| Package logs, Arch and SUSE | `/var/log/pacman.log`, `/var/log/zypp/history` | Text |
| Web access logs | `/var/log/apache2/access.log` (Debian), `/var/log/httpd/access_log` (RHEL), `/var/log/nginx/access.log` | Text, Common or Combined Log Format |
| Docker | `/var/lib/docker/containers/<id>/config.v2.json` | JSON |
| cloud-init | `/var/log/cloud-init.log` | Text |

All exist by default when the software is installed.

## What it records

| Source | Fields | Time |
|--------|--------|------|
| `wtmp`, `utmp`, `btmp` | Record type (login, logout, boot, run level), PID, terminal (`pts/0`), user, remote host | Epoch with microseconds, **UTC** |
| `dpkg.log` | `status installed <package> <version>` and other state changes | Local time of the host, no zone |
| `apt/history.log` | One block per run: `Start-Date`, `Commandline`, `Requested-By`, then `Install:`, `Upgrade:`, `Remove:` | Local time, no zone |
| `dnf.rpm.log`, `yum.log` | `Installed:`, `Upgraded:`, `Erased:` and the package | `dnf.rpm.log` has year and offset. `yum.log` has `Dec 02 21:47:31`: local time, no year |
| Access log | Client address, authenticated user, time, method, URI with query string, status code | `[02/Dec/2026:21:40:02 +0000]`, with its offset |
| `config.v2.json` | Container name and id, image, command and arguments, entrypoint, user, PID, `Created`, `State.StartedAt`, `State.FinishedAt`, exit code | ISO 8601, UTC |
| `cloud-init.log` | `Running command [...]` lines | Local time, no zone |

## What you can state and what you cannot

- **Logins.** You can state that a session was opened for that user on that terminal from that address. You cannot state what the user ran. An `ssh host 'command'` without a terminal leaves no record here. In `btmp` the user field holds whatever was typed at the prompt. These files can be truncated or edited by root.
- **Packages.** You can state that a package was installed or removed at that time, and with `apt/history.log`, the exact command and the account that asked. You cannot state that the installed tool was used. A binary copied by hand is not in any package log.
- **Web access logs.** You can state that a request for that URI arrived from that address and got that status. You cannot state that a command ran: a 200 on `?cmd=id` says the script answered, not what it did. The body of a POST is not logged, so a webshell that takes its commands by POST shows only the script name.
- **Containers.** You can state the image and the command a container was created with, and its last start and last finish. Earlier starts of the same container are overwritten.
- **cloud-init.** You can state which commands cloud-init ran on that instance. The log does not say who supplied the user data.

## A worked example

Three records from `web01`. The host is on `Europe/Madrid`, UTC+1 in December.

One record of `/var/log/wtmp`, decoded:

```
type=7 (USER_PROCESS)  pid=2150  line=pts/0  user=alice  host=198.51.100.23  time=1796247524.120338
```

One line of `/var/log/apache2/access.log`:

```
198.51.100.23 - - [02/Dec/2026:21:40:02 +0000] "GET /uploads/img.php?cmd=id HTTP/1.1" 200 54 "-" "curl/8.5.0"
```

One line of `/var/log/dpkg.log`:

```
2026-12-02 22:47:31 status installed nmap:amd64 7.94+git20230807.3be01efb1+dfsg-3build2
```

The rows caarea writes:

```csv
"2026-12-02T21:38:44.120338Z","web01","linux:utmp:login",0,"live","","","pts/0","","alice","",2150,"Login: alice on pts/0 from 198.51.100.23","var/log/wtmp",,,,,
"2026-12-02T21:40:02.000000Z","web01","linux:web:command_injection",0,"live","www-data/web","","/uploads/img.php","httpd/nginx","198.51.100.23","",0,"GET /uploads/img.php?cmd=id (Status: 200, Client: 198.51.100.23)","var/log/apache2/access.log",,,,,
"2026-12-02T21:47:31.000000Z","web01","linux:package:dpkg",0,"live","N/A","","nmap:amd64","dpkg/apt","root","",0,"Debian Package Installed: nmap:amd64 (7.94+git20230807.3be01efb1+dfsg-3build2)","var/log/dpkg.log",,,,,
```

How to read them:

- In the login row `processname` is the terminal and `pid` is the PID of the session process. The same address appears 78 seconds later in the web row.
- In the web row `subject_username` is the client address and `processname` is the script. `target_username` is `www-data/web` because the request had no authenticated user. The row says a request with a command in its query string was served. It is a lead to confirm with process evidence.
- The `dpkg` line says 22:47:31 local. The row says 21:47:31 UTC, converted with the host's zone. `subject_username` is always `root` and `target_username` always `N/A` for this source.

## How caarea reads it

| `artifact` | Source and rule |
|------------|-----------------|
| `linux:utmp:login`, `linux:utmp:logout`, `linux:utmp:boot`, `linux:utmp:runlevel` | `wtmp`, `utmp` and rotated copies |
| `linux:utmp:failed_login` | `btmp` |
| `linux:package:dpkg` | `dpkg.log`, only the `status installed` lines |
| `linux:package:apt` | `apt/history.log`, one row per block: command line, requester, and a summary of what was installed, upgraded or removed |
| `linux:package:rpm:installed`, `linux:package:rpm:upgraded`, `linux:package:rpm:erased`... | `dnf.rpm.log`, `yum.log`. For `yum.log` the year is the year of the file's last write time |
| `linux:package:pacman`, `linux:package:pacman:installed`, `linux:package:pacman:removed` | `pacman.log`: the command run, and each package |
| `linux:package:zypper` | `zypp/history`, the `command` lines |
| `linux:web:command_injection` | Any file with `access.log` or `access_log` in its name. The query string has a parameter named `cmd`, `exec`, `execute`, `command`, `shell`, `run`, `system`, `payload`, `code`, `func`, `function` or `ping` with a value, or a value contains a word such as `whoami`, `curl`, `wget`, `bash`, `nc`, `base64`, `/bin/sh` or `chmod` |
| `linux:web:script_execution` | The path ends in a server-side script extension: `.php`, `.jsp`, `.jspx`, `.asp`, `.aspx`, `.cgi`, `.pl`, `.py`, `.sh` and similar |
| `linux:web:http_post` | Any other POST |
| `linux:container:created`, `linux:container:started`, `linux:container:finished` | Docker `config.v2.json`. Also containerd task `config.json` (one `started` row, dated with the file time) and podman `containers.json` (one `created` row) |
| `linux:cloud_init:command` | `cloud-init.log`, the `Running command` lines that run instance scripts, a shell, or commands such as `curl`, `wget`, `apt`, `yum`, `dnf`, `useradd` or `systemctl` |
| `linux:cron:mail` | Mailboxes under `/var/mail/` and `/var/spool/mail/`: mails whose subject starts with `Cron`, which carries the command cron ran. The row time is the `Date:` header of the mail |

Other requests in an access log (a GET for an image or a page) give no row. Times without a zone are converted to UTC with the host time zone found in the evidence, or the one given with `--tz`.

```bash
caarea -d <folder> -o timeline.csv
```

The rest of the sources and options are in [caarea: what ran on that machine](/en/tools/caarea-execution/).

## Quick reference

| Source | Location | Answers | Time |
|--------|----------|---------|------|
| Logins | `/var/log/wtmp`, `/var/log/btmp`, `/run/utmp` | Who was on which terminal, from where | UTC |
| Packages | `/var/log/dpkg.log`, `/var/log/apt/history.log`, `/var/log/dnf.rpm.log`, `/var/log/yum.log` | What was installed, when, with which command | Mostly local |
| Web | `access.log`, `access_log` | Which requests reached scripts or carried commands | With offset |
| Containers | `/var/lib/docker/containers/<id>/config.v2.json` | Image and command, created, last start, last finish | UTC |
| cloud-init | `/var/log/cloud-init.log` | Commands cloud-init ran | Local |
