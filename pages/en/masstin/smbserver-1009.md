---
layout: "masstin-source"
lang: "en"
ref: "ma-smbserver-1009"
permalink: "/en/artifacts/masstin/smbserver-1009/"
title: "1009 · Anonymous SMB access denied"
description: "The server refused an anonymous request. A row can have both endpoints and an empty account. Here WS01 comes from ClientName after removing the UNC prefix."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBServer%4Security.evtx"
artifacts: ["1009"]
action: "parse-windows"
search_ids: "ClientName ClientAddress Microsoft-Windows-SMBServer/Security EVTX  FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbserver-551", "name": "551 · SMB server rejected authentication"}, {"slug": "smbclient-31001", "name": "31001 · SMB authentication failure on the client"}]
fields: "ClientName ClientAddress"
---

The server refused an anonymous request. A row can have both endpoints and an empty account. Here WS01 comes from `ClientName` after removing the UNC prefix.

## What to cross-check

Review the client logs before tying the attempt to a person. A 551 naming an account in the same second is a distinct observation and should be retained separately.
