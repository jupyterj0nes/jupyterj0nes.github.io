---
layout: "masstin-source"
lang: "en"
ref: "ma-smbclient-30807"
permalink: "/en/artifacts/masstin/smbclient-30807/"
title: "30807 · Lost connection to a share"
description: "ServerName carries the share path. The sample splits into FS01 for the destination and Docs for detail. The observed interruption concerns that share."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30807"]
action: "parse-windows"
search_ids: "ServerName UserName Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30808", "name": "30808 · Connection to a share restored"}, {"slug": "smbclient-30805", "name": "30805 · Lost SMB session"}]
fields: "ServerName UserName"
---

`ServerName` carries the share path. The sample splits into FS01 for the destination and Docs for `detail`. The observed interruption concerns that share.

## What to cross-check

Pair with 30808 by client, server and share name. Do not close the Docs interval with the recovery of another share on FS01.
