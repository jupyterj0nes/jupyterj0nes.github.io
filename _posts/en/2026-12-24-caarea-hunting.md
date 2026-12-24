---
layout: "post"
title: "Running a rule hunt without losing the parent"
short: "Rule-based hunting"
date: 2026-12-24 10:04:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 40
lang: "en"
ref: "caarea-hunting"
tags: ["caarea", "dfir", "windows", "linux"]
description: "Check which rows a command filter keeps, choose the scope of the hunt and inspect the five events that matched in the recording."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "hunting"
---
Administrators use `vssadmin.exe` to list shadow copies. A name-only alert would send me back to routine maintenance logs every day. In the film I open **VSS-DELETE** and inspect three conditions.

| Field | Condition in the recording |
|---|---|
| Process | `vssadmin.exe` |
| Artifact | Sysmon 1 or Security 4688 |
| Command | Contains `delete shadows` |

{% include caarea-motion.html clip="rules" caption="Development editor. After narrowing the argument filter, Live preview shows which event still matches." %}

I test a read-only inventory query as a negative control. A literal filter can miss spacing variations. It will also miss an event if auditing omitted the arguments. I check how many rows have an empty command field before making the filter stricter.

## Run the global hunt

In **Hunting → Set up hunt** I select `TRAINING-01`, enable 25 rules and set the cutoff to **2019-07-19 14:46 UTC**. I leave the end open and enable both statistical tests. The hunt uses this scope even if a display filter leaves just one row in the Timeline.

{% include caarea-motion.html clip="hunting" caption="Global hunt setup and execution in the development build. The selected host contributes 633 in-scope events." %}

**Rule matches** returns five events in this exercise. I open the `vssadmin.exe` match in the Timeline. The parent and the argument explain the alert. Establishing what changed on disk requires additional evidence.

![The selected Sysmon record shows the relevant arguments and the event source.](/assets/images/caarea/event.jpg)

## In a terminal

~~~bash
caarea -d evidence -o case.csv --process-tree --hunt --hunt-output findings.csv
~~~

The CLI applies the [built-in rules](https://github.com/jupyterj0nes/caarea/blob/main/docs/hunting.md). The edited profile and statistical tests in the recording belong to the development viewer. Interactive results stay separate from the scores written to the CSV.

{% include caarea-route.html %}
