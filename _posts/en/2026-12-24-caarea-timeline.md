---
layout: "post"
title: "Reading a command line in the Timeline"
short: "Timeline and sources"
date: 2026-12-24 10:02:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 20
lang: "en"
ref: "caarea-timeline"
tags: ["caarea", "dfir", "windows", "linux"]
description: "Find a process start in the table, check the original command and establish which logs cover the same interval."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "timeline"
---
I drop the folder containing two images and five EVTX files into the case. Before searching for a name, I check which logs came in. On a host represented solely by Sysmon, missing Security events tell me very little about its audit policy.

{% include caarea-motion.html clip="timeline" caption="In the development build, Sources only gives the chart the full window. Unfold all exposes the individual record types." %}

## From the chart to a row

1. Select the training host. Check the first and last Sysmon timestamps.
2. In the preview choose **Sources only → Unfold all** and scroll to the last track. A blank interval can mean a collection gap.
3. Choose **Back to timeline**. Find `vssadmin.exe` and select the start at **14:47:40.706 UTC**.
4. Scroll across to **Command line**. The build in the film keeps UTC pinned on the left. Read the entire argument string before assigning a verdict.

![The selected row keeps its UTC time while the table scrolls to the arguments.](/assets/images/caarea/cover.jpg)

## Did the process start twice?

A Security 4688 and a Sysmon 1 can describe the same launch. I compare host, time, PID, image and parent. When available I follow the `ProcessGuid` in the original EVTX. An Amcache entry with that name answers a different question.

The CSV holds [19 columns](https://github.com/jupyterj0nes/caarea/blob/main/docs/csv-format.md). I keep the `.caarea` file alongside it so the [process viewer](/en/tools/caarea-process-tree/) can distinguish several instances of the same executable.

## The 75 sources in the recording

The groups follow the viewer labels. For example, the 749 rows under **Process starts** include exits and processes observed by other sensors. For Sysmon starts alone, select `evtx:sysmon:1`.

{% include caarea-lanes.html %}

{% include caarea-route.html %}
