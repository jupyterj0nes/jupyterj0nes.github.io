---
layout: post
title: "Windows Prefetch: What It Reveals and How to Analyze It"
date: 2026-04-06 10:00:00 +0100
category: artifacts
section: execution
order: 10
lang: en
ref: windows-prefetch
tags: [windows, prefetch, execution, artifacts]
description: "Read the run count, retained timestamps, volume and file references in a Windows Prefetch file."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

The CAAREA reader test uses a PF with seven launches and only two retained timestamps. It illustrates how much you can miss by counting rows in a CSV.

## Two timestamps for seven launches

With Prefetch enabled, I look for `.pf` files in `C:\Windows\Prefetch`. I process the directory with `caarea -d Prefetch -o pf.csv`. CAAREA writes one row per retained timestamp. Here is a projection of the first row in the reader’s [regression test](https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/prefetch.rs#L240-L260).

~~~text
timestamp      2024-03-18T12:52:11.000000Z
artifact       prefetch
processname    \VOLUME{guid}\TEMP\CAAREA-TEST.EXE
commandline    Prefetch run 2 of 2 recorded (run count 7)…
~~~

The reader composes the text in `commandline`. Look for the original arguments, account and parent in [Sysmon](/en/artifacts/windows-sysmon-execution/) or 4688.

## File Format

```
<EXECUTABLE_NAME>-<HASH>.pf
```

For example:
```
CMD.EXE-4A81B364.pf
POWERSHELL.EXE-022A1004.pf
```

The hash is calculated based on the file path and, in some cases, command-line arguments.

## What Can We Extract?

| Field | Forensic Value |
|-------|---------------|
| Executable name | What ran |
| Run count | How many times |
| Last execution time | When (up to 8 timestamps since Windows 8; a single one on Windows 7 and earlier) |
| Referenced files/dirs | What it touched |
| Volume information | Where it ran from |

## Analysis with PECmd

Eric Zimmerman's **PECmd** is the go-to tool for parsing Prefetch files. It is free and is part of the tool set Eric Zimmerman publishes on his website.

The examples point at the `C:\Windows\Prefetch` of a live system. If you work from a forensic image or a triage, use the path of the `Prefetch` folder you extracted instead: PECmd reads the `.pf` files in any folder.

```bash
PECmd.exe -f "C:\Windows\Prefetch\CMD.EXE-4A81B364.pf"
```

Or process the entire Prefetch directory:

```bash
PECmd.exe -d "C:\Windows\Prefetch" --csv "C:\output" --csvf prefetch_results.csv
```

## Key Investigative Questions

- **Was a specific tool executed?** Check for its `.pf` file.
- **When was it last run?** Look at the last 8 execution timestamps.
- **What files did it access?** The referenced files list can reveal lateral movement, data staging, or exfiltration paths.
- **Was it run from a USB?** Volume serial numbers in the Prefetch data can indicate removable media.

## Coverage

Check the host’s Prefetch settings. Collection may be disabled, particularly on servers. Older files can also rotate out. For a missing PF, check the USN journal and process creation records.

## Quick Reference

- **Location:** `C:\Windows\Prefetch\`
- **Tools:** PECmd, WinPrefetchView, Autopsy
- **Registry key to check status:** `HKLM\SYSTEM\CurrentControlSet\Control\Session Manager\Memory Management\PrefetchParameters`
  - `EnablePrefetcher = 3` → Enabled for both applications and boot

**References** · [libyal · libscca](https://github.com/libyal/libscca)
