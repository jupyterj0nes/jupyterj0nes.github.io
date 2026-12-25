---
layout: "masstin-source"
lang: "en"
ref: "ma-smbclient-30806"
permalink: "/en/artifacts/masstin/smbclient-30806/"
title: "30806 · SMB session restored"
description: "WS01 has recovered a session with FS01. This explains traffic resuming after an outage even without a new user action."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30806"]
action: "parse-windows"
search_ids: "ServerName UserName Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30805", "name": "30805 · Lost SMB session"}, {"slug": "smbclient-30808", "name": "30808 · Connection to a share restored"}]
fields: "ServerName UserName"
---

WS01 has recovered a session with FS01. This explains traffic resuming after an outage even without a new user action.

## What to cross-check

Locate the previous 30805 and check 30808 for each restored share. A recovered session leaves open which files were used again.
