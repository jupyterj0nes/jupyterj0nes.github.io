---
layout: post
title: "WMI subscriptions and the activity that followed"
date: 2026-12-20 10:00:00 +0100
category: artifacts
section: execution
order: 160
lang: en
ref: windows-wmi-execution
tags: [windows, wmi, execution, artifacts]
description: "Correlate WMI-Activity with Sysmon and distinguish a subscription being registered from its consumer firing."
comments: true
last_modified_at: 2026-12-24 12:00:00 +0100
---

The public sample in the recording contains two Sysmon 19 events and two 21 events. Counting those four records as executions would introduce an error before I even opened the process tree.

## Which channel answers the question?

| Event | Log | Meaning | Fields that matter |
|-------|-----|---------|--------------------|
| 5857 | WMI-Activity | A provider was loaded | `ProviderName`, `ProviderPath` (the DLL), `HostProcess`, `ProcessID` |
| 5858 | WMI-Activity | An operation ended with an error | `Operation` (the query), `ClientMachine`, `User`, `ClientProcessId`, `ResultCode` |
| 5859 | WMI-Activity | An event subscription became active | Namespace, query |
| 5860 | WMI-Activity | A temporary event consumer was registered | Namespace, query, `User`, PID of the client |
| 5861 | WMI-Activity | A permanent consumer was bound to a filter | `Namespace`, `ESS` (the filter), `CONSUMER`, `PossibleCause` (full text of filter, consumer and binding) |
| 19 | Sysmon | Event filter created, modified or deleted | `Operation`, `User`, `EventNamespace`, `Name`, `Query` |
| 20 | Sysmon | Event consumer created, modified or deleted | `Operation`, `User`, `Name`, `Type`, `Destination` (what it runs) |
| 21 | Sysmon | Filter bound to consumer | `Operation`, `User`, `Consumer`, `Filter` |

In **WMI-Activity/Operational**, `ClientProcessId` identifies the client of the operation. Resolve it on the indicated machine within that boot. Read the result code on 5858. It may describe a failed query.

## Following the binding

In **Sysmon/Operational** I group events 19, 20 and 21 by namespace, filter and consumer. Binding time dates the subscription. To find out whether it produced activity, identify the configured action and look for the corresponding trace later.

For an action that launches a program, compare the [process creation event](/en/artifacts/windows-sysmon-execution/) with the provider context and time. A name match alone can mix unrelated clients.

## After the logs have rotated

[Faramir](/en/tools/faramir-persistence/) reads the repository at `Windows\System32\wbem\Repository\OBJECTS.DATA`. I compare the surviving subscription with historical events. An object in a later copy cannot establish when each activation took place.

**References** · [WMI](https://learn.microsoft.com/en-us/windows/win32/wmisdk/monitoring-events) · [Sysmon](https://learn.microsoft.com/en-us/sysinternals/downloads/sysmon)
