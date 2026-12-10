---
layout: post
title: "faramir: where the score of a persistence entry comes from"
short: "faramir: where the score comes from"
date: 2026-12-10 18:00:00 +0100
category: tools
section: faramir
order: 12
lang: en
ref: tool-faramir-hunt-score
tags: [faramir, persistence, hunt, hunt_score, rules, dfir]
description: "How faramir works out the hunt_score of each persistence entry: what each rule adds, what the statistical test adds, how they combine, how to ask for the breakdown of one row and how to turn rules off or change them."
comments: true
image: /assets/images/social/faramir.png
---
faramir puts a number from 0 to 100 beside every persistence entry it finds. A number with no explanation is no help in deciding anything, so this article says where it comes from, how to ask faramir for the breakdown of one row, and how to change the rules when they do not fit your network.

## The sum

```
hunt_score = the larger of    A) the rules that fired, added up
                              B) the statistical test
                              (never both added; 100 at most)
```

The number says **how rare the entry is, not how malicious**. Ten points are ten times rarer: 10 is one clean row in ten, 20 one in a hundred, 30 one in a thousand.

Beside the number goes the state (`significant`, `candidate`, `habitual`, `baseline`, `not_evaluated`) and, in `hunt_why`, the reason in words.

## A) The rules

Each rule reads one fact of the entry: its command, its folder or its name. The level of the rule decides the state. Nobody chooses the points: they are measured by counting how often the rule fires on clean machines.

| Level | Examples | Points | State it gives |
|---|---|---|---|
| high | encoded PowerShell, `mshta http://…`, a system name outside its folder, a reverse shell, `ld.so.preload` | 33 on Windows and 29 on Linux when it never fired on a clean machine | `significant` |
| medium | PowerShell with a hidden window, a remote-management tool, a cron job every minute, a script in a folder nothing is installed in | The same when it never fired; 23 to 30 when a few clean rows show it | `candidate` |
| low | no longer on the system, a random-looking name, runs from AppData | Measured the same way: 18 to 33 | By itself it changes no state the test or another rule gave |

Why 33 and not 100? Because the clean Windows reference has 2,148 rows. If a rule fired on none of them, all that can be claimed is "fewer than one in 2,149", and that is 33 points. A larger reference would raise the ceiling.

**How they add.** Two rules that read different facts add. This scheduled task:

```
powershell.exe -ExecutionPolicy Bypass -WindowStyle Hidden -File "D:\jobs\sync.ps1"
```

carries two: the hidden window with the policy bypass (33) and the script in a folder nothing is installed in (33). Total, 66.

Rules that read the same fact count once. A script of SYSTEM in AppData fires three rules ("script in a user folder", "SYSTEM from a user folder", "runs from AppData"), but all three say one thing, that it is in AppData. It is worth the heaviest of them: 33, not 99.

## B) The statistical test

It needs something to compare with: a date the investigation starts from (`--baseline`) or several machines in the case. Without either it is off, and everything comes from the rules. That is the case when you read a single machine.

When it runs, it asks four questions of each row, always against the other rows of the same technique:

| Question | Weighs a lot when |
|---|---|
| How many entries live in this kind of folder? | It is the only service in `ProgramData` among 1,200 |
| How many have a name of this shape? | It is the only one with a name of random letters and digits |
| On how many machines is this same entry? | It is on 1 of 40; nothing if it is on all of them |
| Were several techniques written on that machine in the same minute? | A Run value, a task and a service appear together |

The four answers become one figure, and that figure is compared with the reference rows: 13 points if one in twenty is as unusual, 20 if one in a hundred, 30 if one in a thousand. With N reference rows it can never say more than "one in N + 1".

## What leaves a row at 0

These entries are worth 0, whatever rule fired:

| The entry | State |
|---|---|
| is on the clean reference machines faramir carries, or in your `--known-good` CSV | `habitual` |
| ships with the system (and no high rule fired) | `habitual` |
| is on several machines of the case | `habitual` |
| was written before the `--baseline` date | `baseline` |

## Ask the row

There is no need to do the sum by hand. In the window, with a row selected, the button **Why this score?** beside its score opens the breakdown; it is also the first entry of a right click on any row. From the command line it is `--why` with the number of the row in the timeline of the case:

```
faramir --case incident-4711 --why 12
```

```
Row 12 · 2026-06-07 02:59:50.731 · WS01 · windows:persistence:scheduled_task
powershell.exe -ExecutionPolicy Bypass -WindowStyle Hidden -File "D:\jobs\sync.ps1"

candidate, 66 point(s)

Rules that fired (points: how rare each is on clean Windows machines)
   +33  H1027 (medium)  Script run from a folder no program is installed in  [T1059]
   +33  H1002 (medium)  PowerShell with hidden window or policy bypass  [T1059.001]
  rules: 33 + 33 = 66

Statistical test: did not judge this row (it needs --baseline or several hosts, and a row put to it)

66 points, all from the rules: the statistical test did not judge this row.
```

A rule that adds nothing is shown with `+0` and the reason: it reads the same fact as a heavier one, it is noise on that system, or the row is `habitual`. When the test spoke, its points are shown beside those of the rules, and you see which of the two decides.

The breakdown is worked out from the hunt columns of the row itself, without reading the evidence again. A timeline written a month ago explains itself the same way.

## Fit it to your network

`--rules` lists the rules with their id, their level and what each is worth on Windows and on Linux. `--rule` changes what the hunt does with one:

```
faramir --rules
faramir --case incident-4711 --rule H1002=off
faramir --case incident-4711 --rule H1027=high
faramir --case incident-4711 --rule H1027=default
faramir --case incident-4711 --rule none
```

| Setting | What it does |
|---|---|
| `off` | The rule is not run: no clause in `hunt_why`, no points, no state |
| `high` | A row it fires on is `significant` |
| `medium` | A row it fires on is `candidate` |
| `low` | It adds its points and by itself changes no state |
| `default` | The level the catalogue gives it |
| `none` | Every setting forgotten |

The settings are kept with the case and the hunt runs again over the rows already read, without reading the evidence again. In the window they are in the options of the case, under **Edit the rules…**. A row whose rule was given another level says so: `H1027 (high, medium by default)`.

The level can be changed because it is a claim about your network: a remote-management tool is a `candidate` in general and may be nothing where it is the one the helpdesk uses. The points cannot, on purpose: they are a measure of rarity on clean machines. With a number typed in by hand, a 33 would stop meaning "one clean row in two thousand".

## What the number does not say

- **It does not say something is bad.** A 66 is "this is almost never seen on a clean machine". The task an administrator sets up with a script of their own and a hidden window scores the same as an attacker's. The decision is yours, in the `verdict` column.
- **It does not say the rest is good.** An implant under the name of a Windows file, in the Windows folder, is `habitual`.
- **It depends on the reference.** The clean machines behind it are lab servers. A workstation with years of installed software will show more noise, and `--known-good` and `--rule` are there for that.

The other tools of the family use the same scale; what they share is in [how the hunt score is calculated](/en/tools/hunt-score-across-tools/). Every rule of faramir and what was measured with each is in the [hunting documentation](https://github.com/jupyterj0nes/faramir/blob/main/docs/hunting.md).
