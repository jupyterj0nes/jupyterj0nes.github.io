---
layout: post
title: "faramir's window, step by step"
short: "faramir's window, step by step"
date: 2026-12-09 01:00:00 +0100
category: tools
section: faramir
order: 15
lang: en
ref: tool-faramir-window
tags: [faramir, persistence, gui, hunt, szechuan-sauce, wannacry, linux, dfir]
description: "Six public images of compromised machines dropped on faramir's window: how the evidence is read, the four ways to look at the case, and how your verdict ends up in the timeline."
comments: true
---
The [first article](/en/tools/faramir-persistence/) is all command line. This one is the window: `faramir --ui`, or a double click on Windows. It does nothing the command line cannot do, because every button runs `faramir --case …` underneath, but a case with several machines is read faster as a picture.

The whole walkthrough is this video, about five minutes. Below it is the same thing step by step, each step with its piece of the video and the command that does the same from a terminal.

<video controls playsinline preload="none" style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/full.jpg">
  <source src="/assets/video/faramir-full.mp4" type="video/mp4">
</video>

## The evidence

Everything on screen is public, so you can repeat it: the domain controller and the desktop of [The Stolen Szechuan Sauce](https://dfirmadness.com/the-stolen-szechuan-sauce/) (DFIR Madness), the [KAPE triage of a host with WannaCry](https://github.com/cado-security/kape-wannacry) (Cado Security), the [HDFS master and the web server](https://github.com/ashemery/LinuxForensics) of Ali Hadi's Linux cases, and his [SysInternals case](https://archive.org/details/sysinternals-case). Five disk images and a triage, four Windows and two Linux.

Put in one folder they make an odd case: six machines that never met. But anyone can download them, and each has its published answers. What faramir finds and misses on each of them, one by one, is in [its own article](/en/tools/faramir-public-evidence/).

## 1. Drop the evidence

<video autoplay loop muted playsinline controls style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/reading.jpg">
  <source src="/assets/video/faramir-reading.mp4" type="video/mp4">
</video>

1. Open the window: `faramir --ui`.
2. Drag the folder with the evidence onto it, or the files one by one. The images are not mounted and the triage is not unpacked first.
3. A new case asks once how it is hunted. There are four options and each one says what it does: the date the investigation starts from, carving, timelines of clean machines to compare with, and alpha. I left them as they come. Any of them can be changed later, and the hunt runs again without reading the evidence twice.
4. **Create the case and analyse.**

While it reads, the window says what it is doing. Each technique is a tile: dark while it waits, lit when it has been read, with the rows it gave. The bar fills only where there is a real total to fill, and at the bottom are the last things the run said: the image opened, each volume copied out, each hive searched for deleted keys, the event logs.

Six machines took 66 seconds. Then the hunt runs and says what it found: 8 `significant` and 292 `candidate`, out of 6,565 entries.

From a terminal it is one line, and it writes the same case:

```bash
faramir --case six-hosts -d /evidence/public
```

**Note** 292 candidates is far more than the other article counts, where each machine was run by itself. With several hosts in the case the statistical test is on, and it compares them with each other. Machines of the same network look alike, so what only one of them has stands out. These six have nothing in common, so a lot stands out for no better reason than that. The eight significant rows are another matter: all eight are of the Szechuan Sauce intrusion or of its acquisition.

## 2. The case at a glance

<video autoplay loop muted playsinline controls style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/overview.jpg">
  <source src="/assets/video/faramir-overview.mp4" type="video/mp4">
</video>

The case opens on **Overview**: the figures of the hunt, persistence over time, the states as a ring, techniques, hosts, where it was flagged, at what hours it is written, and the scores.

Every chart is also a filter:

1. Click a host and everything on screen becomes that host alone. The domain controller: 5 significant, 21 candidates, 797 rows.
2. `Esc` clears the filter.
3. Click the `significant` chip at the top and only those rows are left: two hosts, two techniques, one night.

## 3. When it was written

<video autoplay loop muted playsinline controls style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/chronicle.jpg">
  <source src="/assets/video/faramir-chronicle.mp4" type="video/mp4">
</video>

**Chronicle** is the same rows over time, one lane per host. What the hunt let pass is a faint band. What it flagged is a mark of its own.

1. Point at a mark to read it.
2. The mouse wheel goes closer or farther, around the pointer. A drag moves along, and a double click shows the whole case again.
3. Click a mark and its row opens in the table, with why it was flagged.

The mark in the video is a service whose driver runs from a `Temp` folder. It is the driver of the tool the image was taken with. True, harmless, and I would rather see it.

## 4. Host by host

<video autoplay loop muted playsinline controls style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/explorer.jpg">
  <source src="/assets/video/faramir-explorer.mp4" type="video/mp4">
</video>

**Explorer** draws the hosts as a map. Each one is a ring of its rows by state, and those with something flagged glow. A thread joins two hosts that have the same flagged entry. Here it joins the desktop and the domain controller of the Szechuan Sauce case, which is exactly right: the same attacker left the same things on both.

1. Click a host. Everything that persists on it is written out, one tile per technique, the flagged entries first. On the domain controller the first two tiles are the case: the three services that echo into a named pipe (Meterpreter's `getsystem`), `coreupdater.exe`, and the Run value that starts a hidden PowerShell, with 99 points.
2. Point at an entry and it says which rules spoke.
3. Click the name of a tile and the technique opens as a list, flagged entries first, with date and account.
4. The left and right arrows go to the next host. `Esc` goes back, first to the tiles and then to the map.

Windows and Linux hosts are read the same way. On the HDFS master the tiles are initramfs scripts, systemd units, init scripts and udev rules.

To open the window straight on a host:

```bash
faramir --ui --case six-hosts --ui-host 20200918_0347_CDrive
```

## 5. The row, and your verdict

<video autoplay loop muted playsinline controls style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/verdict.jpg">
  <source src="/assets/video/faramir-verdict.mp4" type="video/mp4">
</video>

**Timeline** is the table: every row in the 19 columns of the CSV.

1. Click **flagged** at the top and only what the hunt flagged is left. Click the `SCORE` column and the highest come first.
2. Type in the search box. It looks in every column: `coreupdater` leaves two rows, the same service on two machines, fifteen minutes apart.
3. Click a row. Its detail says why it was flagged (*in a system folder under a name Windows does not ship*, and *on 2 of 4 hosts*) and where it was read from: the `SYSTEM` hive inside the image.
4. Mark it: `suspicious`, `confirmed` or `benign`, and a note in your words.

The verdict and the note are written into the CSV, in its last two columns, and are carried onto the next timeline when you add evidence to the case. Any tool that opens the CSV sees them.

## The rest

Keys (`1` to `4` change view, `Ctrl+F` searches, `N` goes to the next flagged row, `F1` lists them all), saved views, the notes of the case and the way to agentc00pr and back are in [the window's page](https://github.com/jupyterj0nes/faramir/blob/main/docs/window.md) of the documentation.

Thanks to DFIR Madness, Ali Hadi and Cado Security for publishing evidence anyone can try a tool on.
