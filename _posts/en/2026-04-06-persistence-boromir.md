---
layout: post
title: "Persistence Boromir: No One Persists Without Being Detected"
date: 2026-04-06 06:00:00 +0100
category: tools
section: legacy
order: 20
lang: en
ref: tool-boromir
tags: [boromir, persistence, windows, registry, forensics, tools]
description: "Persistence Boromir detects and catalogs 24 persistence mechanisms on compromised Windows systems, generating a chronological timeline of all artifacts found."
comments: true
---

## Where the name comes from

The name plays on Boromir's line: "One does not simply persist without being detected". Boromir couldn't resist the temptation of the One Ring, and malware can't resist leaving persistence on the machine either. Boromir ended up showing his intentions, and the tool shows all the ways something persists on a Windows system.

## What Persistence Boromir is

Persistence Boromir is a Python forensic tool created by Alejandro Gamboa ([AI3xGP](https://github.com/AI3xGP/Persistence_Boromir)), with contributions from [@skyg4mb](https://github.com/skyg4mb) and [@jupyterj0nes](https://github.com/jupyterj0nes). It detects and catalogs 24 different persistence mechanisms on compromised Windows systems, and builds a timeline from them that lets the analyst focus on the incident's "red zone."

- Original repository: [github.com/AI3xGP/Persistence_Boromir](https://github.com/AI3xGP/Persistence_Boromir)
- My fork: [github.com/jupyterj0nes/Persistence_Boromir](https://github.com/jupyterj0nes/Persistence_Boromir)
- Language: Python
- Author: Alejandro Gamboa (AI3xGP)
- My role: contributor

## Why persistence matters

During incident response there is a question that always comes up in the early phases:

> *"How is the attacker maintaining access to the system?"*

If you don't identify all the persistence mechanisms, the attacker will return after you "clean" the system. The Run registry keys are only part of it: there are 24 documented techniques, and many of them are little known even to experienced analysts.

## The 24 persistence mechanisms

The "MITRE Technique" column uses the codes of MITRE ATT&CK, a public catalogue of attack techniques. Each technique has a code (for example, T1547.001) you can search for to read how it works.

### Windows registry

| Mechanism | MITRE Technique | Description |
|-----------|----------------|-------------|
| Run / RunOnce | T1547.001 | Execution at logon |
| Image File Execution Options | T1546.012 | Process execution hijacking |
| AppPaths | T1546 | Application path redirection |
| Shell Extensions | T1546.015 | COM shell extensions |
| Winlogon | T1547.004 | Logon process hooks |
| AppInit_DLLs | T1546.010 | DLLs loaded into every process |

### Execution and services

| Mechanism | MITRE Technique | Description |
|-----------|----------------|-------------|
| Windows Services | T1543.003 | Malicious services |
| Scheduled Tasks | T1053.005 | Scheduled tasks |
| Startup Folders | T1547.001 | Startup folders |

### Hijacking and advanced techniques

| Mechanism | MITRE Technique | Description |
|-----------|----------------|-------------|
| DLL Search Order Hijacking | T1574.001 | Exploiting DLL search order |
| COM Object Hijacking | T1546.015 | COM object hijacking |
| WerFaultHangs | No code | Windows error handler abuse |
| Logon Scripts | T1037.001 | Scripts executed at logon |

These tables show 13 of the 24 techniques. The full list is in the tool's repository.

## How it works

This article introduces the tool and stops there. To install it and see its requirements and options, go to the repository's README.

Boromir walks the system (or a mounted forensic image) looking for every persistence mechanism it knows. A mounted forensic image is the copy of a disk opened as if it were one more drive, so its files show up as ordinary folders:

```bash
python boromir.py --target /evidence/mounted_image/ --output results.csv --timezone "Europe/Madrid"
```

### The output CSV

Each row of the CSV has these fields:

| Field | Description |
|-------|-------------|
| Timestamp | When the persistence was created/modified |
| Mechanism | What type of persistence it is |
| Path | Where it's located (registry key, file path, etc.) |
| Value | What it executes |
| Details | Additional information |

### The "red zone"

With the results sorted by date you can see the **red zone**: the period in which the attacker set up their persistence mechanisms. That tells you when the infection occurred and what was installed as persistence, and those dates are what you correlate with other artifacts (logs, prefetch, etc.).

## When to use Boromir

| Moment | What for |
|---|---|
| Initial triage | To find out whether there is malicious persistence on this machine |
| After cleanup | To check that all the persistence mechanisms have been removed |
| Hunting | To look for persistence proactively across the infrastructure |
| Training | To understand the 24 Windows persistence mechanisms |

## Upcoming posts

- Detailed analysis of each persistence mechanism
- Step-by-step execution guide
- Interpreting results and detecting false positives
- Integration with KAPE and other triage tools
- Case study: detecting persistence in a real incident
