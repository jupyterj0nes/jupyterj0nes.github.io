---
layout: "post"
title: "Turning a process tree into a client video"
short: "Process tree and export"
date: 2026-12-24 10:07:00 +0100
last_modified_at: 2026-12-24 12:00:00 +0100
category: "tools"
section: "caarea"
order: 70
lang: "en"
ref: "caarea-process-tree"
tags: ["caarea", "dfir", "windows", "linux"]
description: "Keep eight processes in context, choose the clock and check which details will appear in a GIF or MP4."
comments: true
image: "/assets/images/social/caarea.png"
caarea_view: "process-tree"
---
Starting at `vssadmin.exe` shows the end of one branch. I select PowerShell PID 3912 higher up the tree so I can explain why I looked at the other two shells.

{% include caarea-motion.html clip="tree" caption="Eight processes from the exercise. Playback compresses the initial wait while the UTC clock preserves the original times." %}

## Verify the links

From the finding I open **Timeline → Processes**. I check each link against `ProcessGuid` and `ParentProcessGuid` in Sysmon. For PID-only records I check the host, start, exit and boot boundary. I keep both the CSV and `.caarea` file for anyone who needs to revisit the evidence.

## Choose a branch to present

The export shown here is in development. In **Export GIF / MP4** I select the instance connecting the branches. The studio renders a bounded selection. Check the omitted link count before describing the tree as complete.

{% include caarea-motion.html clip="export" caption="Design and Timing control the logo, text and time scale without changing the evidence." %}

1. In **Design** review the title, footer, logo and visible names. I start with generic labels when preparing an external copy.
2. In **Timing** choose elapsed time or UTC. Make any compressed pauses clear to the audience.
3. In **Steps** mark the three requests to change recovery settings. The labels are analyst annotations.
4. Preview the first and last frames. Review free text as closely as process names.

Both formats use a local FFmpeg installation. MP4 requires `libx264`. In a report I link the video alongside a table of the original timestamps and the source of each record.

[Studio settings and limits](https://github.com/jupyterj0nes/caarea/blob/main/docs/window.md#export-a-process-tree-for-a-client)

{% include caarea-route.html %}
