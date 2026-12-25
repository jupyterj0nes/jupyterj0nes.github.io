---
layout: "masstin-source"
lang: "en"
ref: "ma-rdpclient-1024"
permalink: "/en/artifacts/masstin/rdpclient-1024/"
title: "1024 · Requested RDP target"
description: "Client WS01 recorded the name it received at connection start. The reader strips the port from Value, so FS01:3389 appears as FS01 in the CSV."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-RDPClient%4Operational.evtx"
artifacts: ["1024"]
action: "parse-windows"
search_ids: "Value Computer Security.UserID Microsoft-Windows-TerminalServices-RDPClient/Operational EVTX RDP CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdpclient-1102", "name": "1102 · Outbound RDP connection address"}, {"slug": "rdpcorets-131", "name": "RdpCoreTS 131 · TCP connection accepted"}]
fields: "Value Computer Security.UserID"
---

Client WS01 recorded the name it received at connection start. The reader strips the port from `Value`, so FS01:3389 appears as FS01 in the CSV.

## What to cross-check

Look for the client’s 1102 to check the IP. If an alias or intermediary was involved, retain the requested name alongside the observed address.
