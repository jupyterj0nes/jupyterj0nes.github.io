---
layout: "masstin-source"
lang: "en"
ref: "ma-smbclient-31001"
permalink: "/en/artifacts/masstin/smbclient-31001/"
title: "31001 · SMB authentication failure on the client"
description: "The machine that wrote the event is the source. Masstin splits the server and share in the UNC path and separates domain and username. Docs appears in detail."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Security.evtx"
artifacts: ["31001"]
action: "parse-windows"
search_ids: "ServerName ShareName UserName Microsoft-Windows-SMBClient/Security EVTX  FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbserver-551", "name": "551 · SMB server rejected authentication"}, {"slug": "security-4625", "name": "4625 · Why a logon failed"}]
fields: "ServerName ShareName UserName"
---

The machine that wrote the event is the source. Masstin splits the server and share in the UNC path and separates domain and username. Docs appears in `detail`.

## What to cross-check

Compare the time with 551 and 4625 on the server. If account and `hosts` agree, keep all three observations under the same attempt instead of counting three failures.
