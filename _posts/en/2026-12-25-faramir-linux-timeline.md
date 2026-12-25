---
layout: post
title: "Cron and systemd in Faramir. Four rows at 09:10"
short: "Cron and systemd in Faramir. Four rows at 09:10"
date: 2026-12-25 01:24:00 +0100
category: tools
section: faramir
order: 24
lang: en
ref: tool-faramir-linux-timeline
tags: [faramir, dfir, linux, cron, systemd, timeline]
description: "Use a small CSV to distinguish a file timestamp, a scheduled time and evidence of execution."
comments: true
image: /assets/images/social/faramir.png
---
Open [this four-row CSV](/assets/data/faramir/sample.csv) in Faramir and select the last row. The time column reads **09:10 UTC**. The timer details show **04:10**. Which time would you put in the report for the process start?

[![Faramir Timeline with four rows at 09:10 and inventory.timer selected](/assets/images/faramir/timer.png)](/assets/images/faramir/timer.png)

Neither. I gave four test files the same modification time and ran Faramir over the folder. The CSV is the output from that run. No scheduler ran those files in this exercise.

## Reading the four rows

| Source | What the CSV records |
|---|---|
| [Periodic directory](/en/artifacts/faramir/linux-cron-periodic/) | `healthcheck` sits in `/etc/cron.daily/`. The directory supplies the label. |
| [System cron](/en/artifacts/faramir/linux-cron-system-job/) | `/etc/cron.d/inventory` contains a job for root. Its `commandline` includes `/usr/bin/true`. |
| [Service](/en/artifacts/faramir/linux-systemd-service/) | `inventory.service` references the same program in a separate file. |
| [Timer](/en/artifacts/faramir/linux-systemd-timer/) | `inventory.timer` points to `inventory.service`. Its calendar specifies 04:10. |

Group by `processname` and you merge the two references to `/usr/bin/true`. Count the timer as another launch and you count the same relationship twice. Keep `source_file` visible and search the table for `inventory.service`. It appears in both the definition and the timer reference.

## Reopen the example

Download the CSV and open it in the window, or run this command in your download directory.

```bash
faramir --ui --ui-timeline sample.csv --ui-view timeline --ui-select 3
```

Row numbering starts at zero. The `live` state describes how the entry was obtained. Read `hunt_why` for the reason behind `not_evaluated`. This sample has a single host and no baseline.

In a case I would request the journal for that boot, the host time zone and the cron logs. To date a process start I would check for a matching [auditd record in CAAREA](/en/artifacts/linux-auditd-execve/). This CSV supports a finding about two configurations referencing the same program. Execution time remains open.

[Back to persistence](/en/artifacts/#persistence) · [Faramir columns](https://github.com/jupyterj0nes/faramir/blob/main/docs/output.md)
