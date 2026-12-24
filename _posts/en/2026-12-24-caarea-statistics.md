---
layout: "post"
title: "Why 254 launches appear in two findings"
short: "Statistical hunting"
date: 2026-12-24 10:06:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 60
lang: "en"
ref: "caarea-statistics"
tags: ["caarea", "dfir", "windows", "linux"]
description: "PING.EXE goes from 0 of 31 starts to 254 of 586. Read the denominators, percentage-point change and adjusted q value."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "statistics"
---
Adding the two rows in the film gives 508. The EVTX contains **254 PING.EXE starts** in scope. All came from `cmd.exe`, so the parent–child test counts those same launches again.

{% include caarea-motion.html clip="stats" caption="Statistics → Compare in the development build. Switching between the executable and the pair leaves the counts unchanged." %}

## Rebuild the comparison

In **Set up hunt** I choose the training host and both frequency tests. The cutoff is 19 July 2019 at 14:46 UTC. I leave the end open and compare only Sysmon starts on that machine.

![UTC cutoff and the two frequency tests in the development build.](/assets/images/caarea/setup.jpg)

{% include caarea-ratio.html %}

**Starts before** counts matches among eligible starts before the cutoff. **Starts in case** uses starts from the cutoff onward. Of 633 events in scope, 586 are eligible starts. The remaining events describe other activity. Pair comparisons require two known names.

**Share change** is the difference in percentage points. A fold increase from zero would require dividing by zero.

## What I check next

I open **Compare**, select the pattern and inspect the arguments and spacing between launches. A reachability check running in a loop could produce this distribution. I would look for a scheduled job and check whether sensor coverage changed.

![The executable and its parent–child pair on the same host.](/assets/images/caarea/statistics.png)

The viewer runs a one-sided Fisher exact test and applies a Benjamini–Hochberg correction. **q ≤ 0.05** qualifies for the significant increases filter. The statistic tests for a change in share. Deciding whether that activity was malicious takes context. Here the baseline has only 31 starts, collection has gaps and repeated calls may come from one script.

[Method and limitations](https://github.com/jupyterj0nes/caarea/blob/main/docs/window.md#statistical-hunting)

{% include caarea-route.html %}
