---
layout: "masstin-source"
lang: "en"
ref: "ma-winrm-6"
permalink: "/en/artifacts/masstin/winrm-6/"
title: "WinRM 6 · Client-side WSMan session"
description: "The connection field holds the URI used by WS01. Masstin extracts FS01 as the destination and retains the text with the port and path in detail. It skips connections back to the same host."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-WinRM%4Operational.evtx"
artifacts: ["6"]
action: "parse-windows"
search_ids: "connection Computer Microsoft-Windows-WinRM/Operational EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Logon on the destination"}, {"slug": "sysmon-3", "name": "Sysmon 3 · Process and network connection"}]
fields: "connection Computer"
---

The `connection` field holds the URI used by WS01. Masstin extracts FS01 as the destination and retains the text with the port and path in `detail`. It skips connections back to the same host.

## What to cross-check

Look for the network logon on FS01 and separate session establishment from later activity. Identifying processes requires destination records.
