---
layout: post
title: "Did the service ever start?"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 140
lang: en
ref: windows-services-execution
tags: [windows, services, execution, artifacts]
description: "Distinguish installation from a state change, a failed launch or a timeout in Windows event logs."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

I counted **9 records for 7045 and 419 for 7036** in the demo CSV. Counting installations would give me a very different answer from counting starts. I begin with one service name on one machine and sort its history by time.

## Installation, state and errors

| Event | Log | Meaning | Fields that matter |
|-------|-----|---------|--------------------|
| 7045 | System | A service was installed | `ServiceName`, `ImagePath`, `ServiceType`, `StartType`, `AccountName` |
| 4697 | Security | A service was installed | `ServiceName`, `ServiceFileName`, `ServiceAccount`, and the **subject**: the account that installed it |
| 7036 | System | A service entered the running or the stopped state | Service name, state |
| 7034 | System | A service terminated unexpectedly | Service name, how many times |
| 7031 | System | A service terminated unexpectedly, and the recovery action taken | Service name, count, action |
| 7000 | System | A service failed to start | Service name, error |
| 7009 | System | A service did not answer the start request before the timeout | Service name, timeout in ms |
| 7040 | System | The start type of a service changed | Service name, old and new start type |

In `System.evtx`, 7045 preserves the image path and configured service account. If I have 4697 in `Security.evtx`, I check the subject that registered it. The accounts can differ.

## Two records for one installation

The public EVTX-to-MITRE-Attack collection includes this pair for `BTOBTO` on 13 December 2021. I have left the command line out to focus on the accounts.

| UTC | Source | Useful field |
|---|---|---|
| 12:55:45.250084 | 7045 | Service account · LocalSystem |
| 12:55:45.250905 | 4697 | Installing subject · OFFSEC\admmig |

The gap is 821 microseconds. The names match. Check the image path and host before counting two installations. To establish a start I look for a 7036 transition to running or the corresponding process creation. If I find a 7009 first, I check the timeout and retries.

## Checking the configuration

CAAREA reads those events. I open [Faramir](/en/tools/faramir-persistence/) to inspect `SYSTEM\ControlSet…\Services`. The current registry state may postdate the incident. Compare the path with the original installation event and record any change.

**References** · [4697](https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-4697)
