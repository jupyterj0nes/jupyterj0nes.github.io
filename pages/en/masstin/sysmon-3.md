---
layout: "masstin-source"
lang: "en"
ref: "ma-sysmon-3"
permalink: "/en/artifacts/masstin/sysmon-3/"
title: "Sysmon 3 · Process and network connection"
description: "The sample links explorer.exe on WS01 to port 445 on FS01. The reader uses Initiated and port numbers to determine direction. It selects only the service ports listed in the code."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-Sysmon%4Operational.evtx"
artifacts: ["3"]
action: "parse-windows"
search_ids: "Initiated Image SourceIp SourcePort DestinationIp DestinationPort Protocol Microsoft-Windows-Sysmon/Operational EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5140", "name": "5140 · Share access"}, {"slug": "smbclient-30803", "name": "30803 · SMB network connection failed"}]
fields: "Initiated Image SourceIp SourcePort DestinationIp DestinationPort Protocol"
---

The sample links explorer.exe on WS01 to port 445 on FS01. The reader uses `Initiated` and port numbers to determine direction. It selects only the service ports listed in the code.

## What to cross-check

Compare the time and both addresses with the server log. Preserve ProcessGuid from the original Sysmon event to identify the exact process instance. The connection alone cannot establish authentication.
