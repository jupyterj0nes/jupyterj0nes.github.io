---
layout: post
title: "Did the cron job or systemd timer fire?"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 340
lang: en
ref: linux-cron-systemd-persistence
tags: [linux, cron, systemd, execution, artifacts]
description: "Check a schedule against the journal, cron mail and the most recent trigger of a persistent timer."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

The Linux image in the film yielded **eight persistent timer stamps** and 52 `linux:journal:systemd_started` messages. Those counts measure different things. To investigate one job I need the unit name and the boot it belonged to.

## Two traces of a cron job

A `CMD` message in `/var/log/cron`, syslog or the journal places a user and the command cron handed to the shell. If the same message appears in two places, check whether one received a forwarded copy.

Cron mail can outlive the log. In `/var/mail` or `/var/spool/mail` the subject may retain the command and the body may explain why it failed. CAAREA labels the row `linux:cron:mail`. Mail time can lag behind job start.

## Reading a timer stamp

1. Find `/var/lib/systemd/timers/stamp-*`. Record the mtime that supplies `linux:systemd:timer_triggered`.
2. Check the definition in [Faramir](/en/tools/faramir-persistence/) to identify the associated service.
3. Find the service start and exit status in the [journal](/en/artifacts/linux-journald-syslog-execution/). Where available, [auditd](/en/artifacts/linux-auditd-execve/) can supply the executable and arguments.

A later activation can overwrite the stamp time. Reconstructing a full week requires historical logs. The mtime of a crontab only dates a configuration edit.

| Evidence | Question |
|---|---|
| Crontab or unit in Faramir | What was scheduled? |
| `linux:journal:cron` or `linux:syslog:cron` | Which command reached the shell? |
| `linux:systemd:timer_triggered` | When did the timer last fire? |
| Service result or mail | What outcome was recorded? |

**References** · [systemd.timer(5)](https://man7.org/linux/man-pages/man5/systemd.timer.5.html) · [crontab(5)](https://man7.org/linux/man-pages/man5/crontab.5.html)
