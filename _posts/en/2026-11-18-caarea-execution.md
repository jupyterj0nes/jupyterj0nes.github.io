---
layout: "post"
title: "Following a process back to its source with CAAREA"
short: "CAAREA in two minutes"
date: 2026-11-18 23:30:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 10
lang: "en"
ref: "tool-caarea"
tags: ["caarea", "dfir", "windows", "linux"]
description: "Three recovery utilities started in separate shells. One PowerShell process connects them. Follow the evidence from Windows and Linux disk images to a process tree."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "execution"
---
{% include caarea-film.html %}

At my last company I wrote a Python command-line tool called `process_hunter`. I was tired of looking up a parent PID, finding its parent, then losing my place in the log. That script grew into **CAAREA**.

I still use the CLI to process a directory of evidence. When I want to know why a process caught my eye, I open the timeline and read the command line alongside the other records from that host.

## Three shells in eleven seconds

Three alerts in the Sysmon sample look unrelated if I group them by the immediate parent PID.

| 19 July 2019 · UTC | cmd.exe PID | Child | Requested action |
|---|---:|---|---|
| 14:47:40.706 | 6896 | `vssadmin.exe` | Delete shadow copies |
| 14:47:45.624 | 4500 | `wbadmin.exe` | Delete the backup catalog |
| 14:47:52.010 | 6216 | `bcdedit.exe` | Disable recovery |

Go up one more level. Each shell leads back to **`powershell.exe`, PID 3912**, created at 14:43:03. I set the case start to 14:46. If I had discarded the older records on import, I would have lost the one event that connects all three branches.

{% include caarea-motion.html clip="tree" caption="Follow each branch to the same PowerShell instance. The clock shows the original UTC times." %}

[Sysmon Event ID 1](/en/artifacts/windows-sysmon-execution/) records each process and its arguments. Before writing that the backups were gone, I would check the volume and the backup logs for the outcome.

## Open a case

I build from the [repository](https://github.com/jupyterj0nes/caarea). The film shows a development build. The public source already includes the GUI, timeline, process viewer and rules. Each guide identifies the features still in development.

~~~bash
cargo build --release --locked
caarea --ui
~~~

The binary lands in `target/release`. These examples assume it is on your PATH. For a directory of images and triage packages I usually start in a terminal.

~~~bash
caarea -d evidence -o case.csv --process-tree --hunt
caarea --ui --ui-timeline case.csv
~~~

Keep `case.csv` and `case.caarea` together. The companion file preserves the resolved process links and detailed findings.

## Inside the recording

I combined two lab images with five logs from [EVTX-ATTACK-SAMPLES](https://github.com/sbousseaden/EVTX-ATTACK-SAMPLES). The exercises retain their original timestamps. The combined timeline has **14,732 rows**, [75 record types in eight groups](/en/tools/caarea-timeline/#sources). The samples from the training host span ten days with gaps in collection.

{% include caarea-route.html %}

## What can I put in the report?

Amcache can put a file in an inventory. A task definition tells me what the scheduler was supposed to run. I check [Faramir](/en/tools/faramir-persistence/) for Run keys, task definitions and the WMI repository. Then I look for a record of the process starting in CAAREA.

The [artifact index](/en/artifacts/#execution) covers where to find each record, which clock it uses and what to check alongside it.
