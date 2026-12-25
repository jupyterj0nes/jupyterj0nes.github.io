---
layout: "masstin-source"
lang: "en"
ref: "ma-smbclient-30808"
permalink: "/en/artifacts/masstin/smbclient-30808/"
title: "30808 · Connection to a share restored"
description: "The client reconnected the Docs share. The graph still points from WS01 to FS01. The event cannot establish whether a previously open file was reopened."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30808"]
action: "parse-windows"
search_ids: "ServerName UserName Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30807", "name": "30807 · Lost connection to a share"}, {"slug": "security-5145", "name": "5145 · SMB object access check"}]
fields: "ServerName UserName"
---

The client reconnected the Docs share. The graph still points from WS01 to FS01. The event cannot establish whether a previously open file was reopened.

## What to cross-check

Bound the interruption with 30807. To find paths checked after recovery, examine 5145 records on FS01 following the reconnection.
