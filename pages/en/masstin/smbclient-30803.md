---
layout: "masstin-source"
lang: "en"
ref: "ma-smbclient-30803"
permalink: "/en/artifacts/masstin/smbclient-30803/"
title: "30803 · SMB network connection failed"
description: "WS01 tried to establish a network connection to FS01. CONNECT covers connectivity changes, including failures before any credentials were exchanged."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30803"]
action: "parse-windows"
search_ids: "ServerName RemoteAddress Address Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30804", "name": "30804 · SMB network connection dropped"}, {"slug": "sysmon-3", "name": "Sysmon 3 · Process and network connection"}]
fields: "ServerName RemoteAddress Address"
---

WS01 tried to establish a network connection to FS01. `CONNECT` covers connectivity changes, including failures before any credentials were exchanged.

## What to cross-check

Check the original status and the name resolution at that time. If `ServerName` is absent, the reader tries binary addresses. With no usable address it has no destination to draw.
