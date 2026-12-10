---
layout: post
title: "How the hunt score is calculated: the same scale in every tool"
short: "The hunt columns: the same states and the same scale"
date: 2026-11-18 23:52:00 +0100
category: tools
section: family
order: 20
lang: en
ref: tool-family-hunt-scale
tags: [hunt, hunt_score, masstin, caarea, faramir, allymacb, etcdump, statistics, dfir]
description: "The three hunt columns mean the same in masstin, caarea, faramir, allymacb and etcdump: the same states, a 0 to 100 scale that measures rarity and not confidence, and rules whose weight is measured on clean machines."
comments: true
image: /assets/images/social/tools.png
---
Every tool on this page ends its timelines with the same columns: `hunt`, `hunt_score` and `hunt_why`. And they mean the same in all of them. This article explains what, because without knowing it a `significant` with 66 points says little, and knowing it you can compare a login row with a persistence row.

## In short

Every row carries three things: a state (`hunt`), a number from 0 to 100 (`hunt_score`) and the reason in words (`hunt_why`).

**The number says how rare the row is, not how malicious.** Ten points are ten times rarer: 10 is one clean row in ten, 20 one in a hundred, 30 one in a thousand.

```
hunt_score = the larger of    A) the rules that fired, added up
                              B) the statistical test
                              (never both added; 100 at most)
```

**A) The rules.** Each rule reads one fact of the row: its command, its folder, its name. What a rule is worth is not chosen by whoever writes it: it is measured by counting how often it fires on clean machines.

| Level of the rule | Examples | Points | State it gives |
|---|---|---|---|
| high | encoded PowerShell, `mshta http://…`, a system name outside its folder, a reverse shell | The most the clean reference allows when it never fired there: 33 in faramir, 39 in caarea, 56 in allymacb | `significant` |
| medium | PowerShell with a hidden window, a remote-management tool, a cron job every minute | The same when it never fired; less when a few clean rows show it | `candidate` |
| low | no longer on the system, a random-looking name | Measured the same way | By itself it changes no state a test or another rule gave |

Two rules that read different facts add: in faramir, a hidden PowerShell (33) that runs a script from a folder nothing is installed in (33) is 66. Rules that read the same fact count once: three rules that say "it is in AppData" are worth the heaviest of the three.

**B) The statistical test.** It needs something to compare with: a start date or several machines. Without either it is off and everything comes from the rules. It compares each investigated row with the reference rows and gives 13 points if one reference row in twenty is as unusual, 20 if one in a hundred, 30 if one in a thousand. With N reference rows it can never say more than "one in N + 1".

**What takes a row out.** These are worth 0 points, whatever fired:

| The row | State |
|---|---|
| is on the clean reference machines, or in your list of known entries | `habitual` |
| ships with the system (and no high rule fired) | `habitual` |
| is on several machines of the case | `habitual` |
| is from before the start date | `baseline` |

**Reading the number.** 0 to 21: like any other. 22 to 47: something strong spoke: in faramir, a rule that never fires on a clean machine. 48 to 73: two different things agree. 74 and up: three or more, or two rules in a tool with a large reference. The decision stays with a person, in `verdict`.

The rest of the article is the same, in detail.

## The states

The `hunt` column can only hold one of these words:

| State | What it means |
|---|---|
| `significant` | It clears the bar: a high rule, or a statistical rarity that survives the correction for having looked at thousands of rows |
| `candidate` | It does not clear the bar, but deserves a look: a medium rule, something rare but not enough, something deleted |
| `habitual` | Something vouches for it: it is on a clean reference machine, or on many machines of the case, or on a list of known items |
| `baseline` | It is from before the date you gave as the start. It serves as reference, it is not judged |
| `not_evaluated` | There was nothing to compare it with |
| empty | The hunt was not run, or nobody had anything to say about that row |

One word is missing on purpose: *suspicious*. A person decides that, and it goes in another column, `verdict`, which no tool writes in.

## The scale

<figure class="diagram"><img src="/assets/images/diagrams/hunt-scale-en.svg" alt="The scale is logarithmic: from 20 to 30 points is not a bit rarer, it is ten times rarer." loading="lazy"><figcaption>The scale is logarithmic: from 20 to 30 points is not a bit rarer, it is ten times rarer.</figcaption></figure>

`hunt_score` runs from 0 to 100 and measures **how rare the row is**, not how sure the tool is.

The idea is simple: every ten points, the row is ten times rarer. For those who want the sum, it is `−10 · log10(p)`, where `p` is the share of normal rows that look at least this rare. If the formula means nothing to you, keep the table:

| Points | Read as |
|---|---|
| 0 | Like any other |
| 13 | One in twenty |
| 20 | One in a hundred |
| 30 | One in a thousand |
| 60 | One in a million |
| 100 | The cap |

That is why `hunt_score >= 30` means the same in masstin's timeline as in faramir's: what is rarer than one in a thousand.

When two independent rules meet on one row, their points add. That is what happens with the probabilities of independent things: they multiply, and on a logarithmic scale multiplying is adding. The lab's `invoice.pdf.exe` scores 78 in caarea because it carries two rules worth 39.

## Where a rule's points come from

This is the least usual part. In almost any tool, whoever writes a rule also sets its severity: "this is an 80". Not here.

A rule's author states only its **level** (high, medium or low), which decides the state. The **points** are measured: the rule is run over clean machines and the hits are counted.

- A rule that fired 21 times on 2,148 clean rows is worth 20 points: one in a hundred.
- A rule that never fired is not worth "infinity". It is worth what the size of the reference allows you to claim: one in 2,149, which is 33 points.
- A rule that fires on more than one clean row in ten is noise: it gives no state and no points, it is only noted.

That last line is the one that changes things most. The classic timestomping rule, `$SI` earlier than `$FN`, fires on one file in four of a clean modern Windows. In [allymacb](/en/tools/allymacb-timestomping-rules/) it stays at 6 points, below the minimum, so it does not score.

And it explains an oddity: the ceiling of a single rule depends on how large the clean reference is. That is why a rule that never fails is worth 33 in faramir (2,148 reference rows), 39 in caarea (8,671), 40 in etcdump (10,017) and 56 in allymacb (431,153). allymacb is not more certain. It has more clean files to compare with than faramir has persistence entries.

## Who vouches

A rule judges a single row. But a freshly installed machine does things every day that, looked at one by one, are extremely rare: Defender running a binary from a temporary folder, an installer laying down thousands of files with old dates, a cloud image with passwordless sudo.

That is why each tool carries inside it what real clean machines did, and whatever matches that is `habitual` **whatever the rule says**. The rule keeps its sentence in `hunt_why`, so that you can see it fired, but it adds nothing.

It shows on a single screen of [etcdump](/en/tools/etcdump-linux-configuration/):

```
[  55] %Leadership = ALL=(ALL) NOPASSWD:ALL    <<< candidate rule LNX-SUDO-NOPASSWD-ALL (medium)
[   4] ubuntu = ALL=(ALL) NOPASSWD:ALL         <<< habitual rule LNX-SUDO-NOPASSWD-ALL (medium)
```

The same rule, on two lines that grant the same thing. Ubuntu ships with the second. (The numbers in brackets are the line of the file, not a score.)

## The statistics

masstin has no rules: it only compares. faramir and allymacb have both, rules and comparison. caarea and etcdump, today, have rules and a clean reference, with no statistical test. Where there is one, the idea is the same:

1. What is being investigated is separated from what serves as reference. In masstin, the days before the start date. In faramir, the other machines or what predates `--baseline`. In allymacb, what the volume did before.
2. For each investigated row, the reference rows that are at least as rare are counted. That gives `p`.
3. Since thousands of rows are looked at together, some will come out rare by chance. That is corrected with Benjamini-Hochberg, a standard statistical method for that problem: the more rows are looked at together, the rarer one has to be to count. `--alpha` is the share of false findings you accept among the significant ones. 0.05 by default: at most one in twenty.

The most important limit comes out of that design, and it is the same in the three that have a statistical test (masstin, faramir and allymacb): **without a reference there are no statistics**. With `N` reference rows or days, nothing can be rarer than one in `N + 1`. The lab has a single day of activity before the incident, which is why its statistical hunt gives little, and noisily, while the rules, which need no past, are right.

How masstin does it in detail is in [graph-hunt](/en/tools/masstin-graph-hunt/).

## How to read `hunt_why`

The third column explains the other two, always in the same order: first the rules, strongest to weakest; then the statistics' words.

```
rule H1009 (high): Script run from a user-writable folder [T1059];
rule H3001 (high): Persistence from a scratch folder [T1547]; on 2 of 5 hosts
```

Each rule starts with `rule`, its identifier and its level. To keep only what the rules said, filter on `rule `. To keep only the statistics, on its absence.

## What the scale does not say

- **It does not say something is bad.** A 78 is "this almost never happens on a normal machine". The administrator who installs an odd tool once a year also gets a 78.
- **It does not say the rest is good.** An attacker who uses what that network's administrators use, at the same hours and from the same machines, is `habitual`.
- **It depends on the reference.** The clean machines behind it are few and from a lab: Windows Server 2016 and Ubuntu 22.04. On another system, or on a network with a lot of in-house software, there will be more noise. Several tools let you measure a reference of your own, and it is worth doing.

What it does do is put things in order. Six thousand persistence entries or a million and a half files are not read; a hundred rows sorted by rarity, with the reason written beside them, are.
