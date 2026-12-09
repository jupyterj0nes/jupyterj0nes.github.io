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
description: "Six public images of compromised machines dropped on faramir's window, in 33 short steps: how the evidence is read, the four ways to look at the case, and how your verdict ends up in the timeline. Every step with its clip and its command line."
comments: true
image: /assets/images/social/faramir.png
---
The [first article](/en/tools/faramir-persistence/) is all command line. This one is the window: `faramir --ui`, or a double click on Windows. It does nothing the command line cannot do, because every button runs `faramir --case …` underneath, but a case with several machines is read faster as a picture.

This page is meant to be followed with the window open. It has 33 steps in five parts. Each step is one thing you do, a short clip of exactly that, and the command line that does the same where there is one. The clips play when they come on screen and have no sound. If you would rather watch it all at once first, this is the whole walkthrough, a little over four minutes:

<video controls playsinline preload="none" style="display:block; margin: 1rem auto; max-width: 100%; border-radius: 6px;" poster="/assets/images/faramir/full.jpg">
  <source src="/assets/video/faramir-full.mp4" type="video/mp4">
</video>

| Part | What you do | Steps |
|---|---|---|
| [1. Drop the evidence](#part-1) | Make a case out of disk images and triages | 1.1 to 1.8 |
| [2. The case at a glance](#part-2) | Read the charts and filter with them | 2.1 to 2.6 |
| [3. When it was written](#part-3) | Follow the flagged entries over time | 3.1 to 3.4 |
| [4. Host by host](#part-4) | Read everything that persists on a machine | 4.1 to 4.9 |
| [5. The row, and your verdict](#part-5) | Find a row, read why, write down what it is | 5.1 to 5.6 |
| [Reference](#reference) | States, keys, options, every command line | |

## Before you start

**faramir.** Download the binary for your system from the [releases page](https://github.com/jupyterj0nes/faramir/releases). There is nothing to install. The released binaries have the window built in.

**The evidence.** Everything on screen is public, so you can repeat it: the domain controller and the desktop of [The Stolen Szechuan Sauce](https://dfirmadness.com/the-stolen-szechuan-sauce/) (DFIR Madness), the [KAPE triage of a host with WannaCry](https://github.com/cado-security/kape-wannacry) (Cado Security), the [HDFS master and the web server](https://github.com/ashemery/LinuxForensics) of Ali Hadi's Linux cases, and his [SysInternals case](https://archive.org/details/sysinternals-case). Five disk images and a triage, four Windows and two Linux. Put them all in one folder.

Together they make an odd case: six machines that never met. But anyone can download them, and each has its published answers. What faramir finds and misses on each of them, one by one, is in [its own article](/en/tools/faramir-public-evidence/).

## 1. Drop the evidence {#part-1}

### 1.1 Drag the evidence onto the window

Open the window (`faramir --ui`, or a double click on Windows) and drag the folder with the evidence onto it. Files one by one work too, and so do the **Add files…** and **Add a folder…** buttons at the bottom left. The disk images are not mounted and the triage is not unpacked first.

{% include clip.html tool="faramir" name="s101-drag" %}

```bash
faramir --ui --case six-hosts -d /evidence/public   # the window, with the folder already on its list
```

### 1.2 Option 1: the date the investigation starts from

A new case asks once how it is hunted. The first option is a date. What was written before it is what the machines looked like when they were trusted, and it becomes the reference. What was written after it is looked at harder. Leave it empty if you do not know it: the machines are then compared with each other.

{% include clip.html tool="faramir" name="s102-baseline" %}

```bash
faramir --case six-hosts --baseline "2020-09-18 00:00"
```

### 1.3 Option 2: carving

Carving reads every disk image sector by sector, looking for registry hives and event log pieces that no file points to any more. It finds persistence an attacker removed. It reads the whole image, so it takes as long as the image is big, and it is off unless you tick it. The second box reads only the free space, which is quicker.

{% include clip.html tool="faramir" name="s103-carving" %}

```bash
faramir --case six-hosts --carve               # the whole image
faramir --case six-hosts --carve-unallocated   # only its free space
```

### 1.4 Option 3: clean hosts to compare with

If you have a machine you know is clean (a fresh install of the same build, a golden image), run faramir on it and give its timeline here. Everything it has is known good on every host of the case and is never flagged.

{% include clip.html tool="faramir" name="s104-clean" %}

```bash
faramir --case six-hosts --known-good clean-host.csv
```

### 1.5 Option 4: alpha

Alpha is the only number the hunt asks for: the share of `significant` rows you accept to be false alarms. 0.05 is one in twenty. Lower it and fewer rows pass the bar. The box next to it turns the hunt off altogether, and the timeline is then only what persists.

{% include clip.html tool="faramir" name="s105-alpha" %}

```bash
faramir --case six-hosts --alpha 0.01
faramir --case six-hosts --no-hunt
```

### 1.6 Create the case and analyse

Click **Create the case and analyse**. I left the four options as they come. The images are opened and their volumes found, and what the run is doing is written at the bottom of the window.

{% include clip.html tool="faramir" name="s106-create" %}

### 1.7 Watch it read

Each technique is a tile: dark while it waits, lit when it has been read, with the rows it gave. The bar fills only where there is a real total to fill. The six machines took 66 seconds; the clip is sped up.

{% include clip.html tool="faramir" name="s107-reading" %}

### 1.8 What the hunt found

When everything is read the rows are hunted, and the window says what it found: 8 `significant` and 292 `candidate`, out of 6,565 entries. Then the case opens.

{% include clip.html tool="faramir" name="s108-found" %}

```bash
faramir --case six-hosts -d /evidence/public   # the same case, from a terminal
```

**Note** 292 candidates is far more than the other article counts, where each machine was run by itself. With several hosts in the case the statistical test is on, and it compares them with each other. Machines of the same network look alike, so what only one of them has stands out. These six have nothing in common, so a lot stands out for no better reason than that, and each of those rows says so in its **why** (`on 1 of 4 hosts; tested, not rare among …`). The eight significant rows are another matter: all eight are of the Szechuan Sauce intrusion or of its acquisition.

## 2. The case at a glance {#part-2}

### 2.1 The figures

The case opens on **Overview**. At the top, what the hunt flagged (8 significant, 292 candidates) and then the size of the case: rows, hosts, pieces of evidence.

{% include clip.html tool="faramir" name="s201-figures" %}

```bash
faramir --ui --case six-hosts --ui-view overview
```

### 2.2 Persistence over time

One bar per period, as tall as the entries written in it. Click a bar, or drag over a span, and only that time is left on screen.

{% include clip.html tool="faramir" name="s202-over-time" %}

### 2.3 What the hunt says

The states of the hunt as a ring. They are explained in the table below.

{% include clip.html tool="faramir" name="s203-states" %}

### 2.4 Techniques and hosts

Which techniques have the most entries, and which hosts. Every bar is a filter.

{% include clip.html tool="faramir" name="s204-bars" %}

### 2.5 Filter by a host

Click a host and everything on screen becomes that host alone. The domain controller: 5 significant, 21 candidates, 797 rows. `Esc` clears the filter.

{% include clip.html tool="faramir" name="s205-filter-host" %}

### 2.6 Filter by a state

Click the `significant` chip at the top and only those rows are left: two hosts, two techniques, one night. `Esc` clears it.

{% include clip.html tool="faramir" name="s206-filter-state" %}

The five states of the hunt, which have the same colour everywhere in the window:

| State | What it means |
|---|---|
| `significant` | It passes the bar of the hunt: a rule of the highest level fired, or the statistical test found it rare enough for alpha. Read these first. |
| `candidate` | Worth a look: a rule of medium level, written after the date you gave, deleted, or present on only one host. |
| `habitual` | What a system ships with, what several hosts share, or what a clean host has. |
| `baseline` | Written before the date the investigation starts from. |
| `not evaluated` | Nothing to compare it with, and no rule spoke. |

## 3. When it was written {#part-3}

### 3.1 Open the chronicle

**Chronicle** is the same rows over time, one lane per host. What the hunt let pass is a faint band, taller where there is more of it. What it flagged is a mark of its own.

{% include clip.html tool="faramir" name="s301-lanes" %}

```bash
faramir --ui --case six-hosts --ui-view chronicle
```

### 3.2 Point at a mark

Point at a mark and it says what it is: the host, the technique, the score, the date and the command.

{% include clip.html tool="faramir" name="s302-point" %}

### 3.3 Go closer

The mouse wheel goes closer or farther, around the pointer. A drag moves along, and a double click shows the whole case again.

{% include clip.html tool="faramir" name="s303-zoom" %}

### 3.4 Open its row

Click a mark and its row opens in the table, with why it was flagged. This one is a service whose driver runs from a `Temp` folder. It is the driver of the tool the image was taken with. True, harmless, and I would rather see it.

{% include clip.html tool="faramir" name="s304-open-row" %}

## 4. Host by host {#part-4}

### 4.1 The map

**Explorer** draws the hosts as a map. Each one is a ring of its rows by state, and those with something flagged glow.

{% include clip.html tool="faramir" name="s401-map" %}

```bash
faramir --ui --case six-hosts --ui-view explorer
```

### 4.2 The thread between two hosts

A thread joins two hosts that have the same flagged entry. Here it joins the desktop and the domain controller of the Szechuan Sauce case, and it is right: the same attacker left the same things on both.

{% include clip.html tool="faramir" name="s402-thread" %}

### 4.3 Open a host

Click a host. Everything that persists on it is written out, one tile per technique, and inside each tile the flagged entries come first. The techniques with something flagged are the first tiles.

{% include clip.html tool="faramir" name="s403-host" %}

```bash
faramir --ui --case six-hosts --ui-host 20200918_0347_CDrive
```

### 4.4 Point at an entry

Point at an entry and it says which rules spoke, its state and its score. These three services echo their own name into a named pipe: it is what Meterpreter's `getsystem` leaves behind.

{% include clip.html tool="faramir" name="s404-services" %}

### 4.5 The Run key

The next tile is the registry Run keys. The first entry starts a hidden PowerShell every time the machine boots, and has 99 points out of 100.

{% include clip.html tool="faramir" name="s405-run-key" %}

### 4.6 The rest of the tiles

Scheduled tasks, and after them every other technique the host has entries for. A tile that does not fit says how many more it has.

{% include clip.html tool="faramir" name="s406-tasks" %}

### 4.7 A technique as a list

Click the name of a tile and the technique opens as a list of everything it has: score, state, date, account and command, the flagged entries first.

{% include clip.html tool="faramir" name="s407-technique" %}

```bash
faramir --ui --case six-hosts --ui-host 20200918_0347_CDrive --ui-technique "windows service"
```

### 4.8 The next host

The left and right arrows go from host to host. Windows and Linux are read the same way: on the HDFS master the tiles are initramfs scripts, systemd units, init scripts and udev rules.

{% include clip.html tool="faramir" name="s408-next-host" %}

### 4.9 Back to the map

`Esc` goes back: from the list to the tiles, and from the tiles to the map.

{% include clip.html tool="faramir" name="s409-back" %}

## 5. The row, and your verdict {#part-5}

### 5.1 The table

**Timeline** is the table: every row, in the 19 columns of the CSV. A row with no date says `no date`.

{% include clip.html tool="faramir" name="s501-table" %}

```bash
faramir --ui --case six-hosts --ui-view timeline
```

### 5.2 Only what was flagged, highest score first

Click **flagged** at the top and only what the hunt flagged is left. Click the `SCORE` column and the highest come first. The key `N` jumps to the next flagged row from anywhere.

{% include clip.html tool="faramir" name="s502-flagged" %}

```bash
faramir --ui --case six-hosts --ui-view timeline --ui-flagged
```

### 5.3 Search

Type in the search box (`Ctrl+F`). It looks in every column: `coreupdater` leaves two rows, the same service on two machines, fifteen minutes apart.

{% include clip.html tool="faramir" name="s503-search" %}

```bash
faramir --ui --case six-hosts --ui-view timeline --ui-search coreupdater
```

### 5.4 A row, and why

Click a row and its detail opens. **why** has one line per reason: here a rule (*in a system folder under a name Windows does not ship*) and the count of hosts (*on 2 of 4 hosts*). **source** says where it was read from: the `SYSTEM` hive inside the image.

{% include clip.html tool="faramir" name="s504-why" %}

```bash
faramir --ui --case six-hosts --ui-view timeline --ui-search coreupdater --ui-select 0
```

### 5.5 Your verdict

Mark the row: `suspicious`, `confirmed` or `benign`. A second click on the same one takes it off.

{% include clip.html tool="faramir" name="s505-verdict" %}

### 5.6 Your note

Write what you found and click **Save notes**. The verdict and the note are written into the CSV, in its last two columns, and are carried onto the next timeline when you add evidence to the case. Any tool that opens the CSV sees them.

{% include clip.html tool="faramir" name="s506-note" %}

To bring the verdicts and notes of an earlier timeline of the same evidence onto a new one from a terminal:

```bash
faramir -d /evidence/public -o new.csv --carry-marks six-hosts.csv
```

## Reference {#reference}

### Changing how the case is hunted

**Options**, top right, shows the four options of step 1 again. **Save and hunt again** applies them to the rows already read, without reading any evidence twice. **Read all the evidence again** starts from scratch, which is what turning carving on needs.

[![The options of a case in faramir's window: the date the investigation starts from, carving, clean hosts to compare with, and alpha](/assets/images/faramir/options.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/faramir/options.webp)

```bash
faramir --ui --case six-hosts --ui-options            # the window, on its options
faramir --case six-hosts --baseline 2020-09-18       # hunt again with a date, nothing is read
```

### Adding and removing evidence

Drop more evidence on an open case and it is added: only the new pieces are read, then the hunt runs again over everything, because one more host changes what is said of the others. The cross next to a piece of evidence, on the left, takes it and its rows out of the case. The evidence itself is never touched.

```bash
faramir --case six-hosts -f /evidence/another-host.E01    # add a piece
faramir --case six-hosts --remove another-host.E01        # take it out
```

### Keys

| Key | What it does |
|---|---|
| `1` `2` `3` `4` | Overview, chronicle, explorer, timeline |
| `Ctrl+F` | Search every column |
| `Ctrl+O` | Open a case |
| `↑` `↓` or `K` `J` | The row before, the row after |
| `PgUp` `PgDn` | Fifteen rows at a time |
| `N` | The next row the hunt flagged |
| `←` `→` | In the explorer, the host before and after |
| `Esc` | Close the row, then clear the filter; in the explorer, go back |
| right click on a row | Copy its command, narrow to its host, its technique or the hour around it, mark it |
| `F1` | The list of keys |

[![The About box of faramir's window, with what draws it and the list of keys](/assets/images/faramir/keys.webp){: style="display:block; margin: 1rem auto; max-width: 100%;" loading="lazy"}](/assets/images/faramir/keys.webp)

### Views and notes

A filter can be kept under a name with the **View** menu, next to the usual questions: what the hunt flagged, significant only, no longer on the live system, what you marked. **Notes**, top right, is a page for the case: the alert that started it, what each host turned out to be, what is left to check. Views and notes are kept in the case file.

### Every command line of this page

| In the window | From a terminal |
|---|---|
| Open the window | `faramir --ui` |
| Open a case | `faramir --ui --case six-hosts` |
| Drop evidence and analyse | `faramir --case six-hosts -d /evidence/public` |
| The date the investigation starts from | `--baseline "2020-09-18 00:00"` |
| Carving | `--carve`, `--carve-unallocated` |
| Clean hosts | `--known-good clean-host.csv` |
| Alpha, or no hunt | `--alpha 0.01`, `--no-hunt` |
| A view | `--ui-view overview`, `chronicle`, `explorer`, `timeline` |
| A host in the explorer | `--ui-host NAME` |
| A technique of that host as a list | `--ui-host NAME --ui-technique "windows service"` |
| Only what was flagged | `--ui-flagged` |
| A search | `--ui-search TEXT` |
| A row with its detail open | `--ui-select N` |
| The options, the notes, the keys | `--ui-options`, `--ui-notes`, `--ui-about` |
| A timeline without a case | `faramir --ui --ui-timeline host.csv` |

The way to agentc00pr and back, what draws the window and how carved rows are shown are in [the window's page](https://github.com/jupyterj0nes/faramir/blob/main/docs/window.md) of the documentation. Every option of the command line is in `faramir --help`.

Thanks to DFIR Madness, Ali Hadi and Cado Security for publishing evidence anyone can try a tool on.
