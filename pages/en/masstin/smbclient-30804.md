---
layout: "masstin-source"
lang: "en"
ref: "ma-smbclient-30804"
permalink: "/en/artifacts/masstin/smbclient-30804/"
title: "30804 · SMB network connection dropped"
description: "The client recorded the loss of an existing network connection. Sorting by event_type alone makes this look like another connection to FS01 because it shares CONNECT with 30803 and 30806."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30804"]
action: "parse-windows"
search_ids: "ServerName RemoteAddress Address Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30805", "name": "30805 · Lost SMB session"}, {"slug": "smbclient-30803", "name": "30803 · SMB network connection failed"}]
fields: "ServerName RemoteAddress Address"
---

The client recorded the loss of an existing network connection. Sorting by `event_type` alone makes this look like another connection to FS01 because it shares `CONNECT` with 30803 and 30806.

## What to cross-check

Find 30805 before concluding the session was lost. Compare drops to other servers from WS01 to distinguish a client network problem from one specific to FS01.
