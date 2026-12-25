---
layout: "masstin-source"
lang: "en"
ref: "ma-smbclient-30805"
permalink: "/en/artifacts/masstin/smbclient-30805/"
title: "30805 · Lost SMB session"
description: "Here the client loses its session with the server. The server may continue to serve other accounts. This row provides no Security logon_id with which to close other sessions."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-SMBClient%4Connectivity.evtx"
artifacts: ["30805"]
action: "parse-windows"
search_ids: "ServerName UserName Microsoft-Windows-SMBClient/Connectivity EVTX  CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "smbclient-30806", "name": "30806 · SMB session restored"}, {"slug": "smbclient-30804", "name": "30804 · SMB network connection dropped"}]
fields: "ServerName UserName"
---

Here the client loses its session with the server. The server may continue to serve other accounts. This row provides no Security `logon_id` with which to close other sessions.

## What to cross-check

Look for 30806 for the same pair of `hosts`. If several sessions overlap, retrieve any additional identifiers from the original record before calculating the outage length.
