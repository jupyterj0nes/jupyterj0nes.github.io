---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4779"
permalink: "/en/artifacts/masstin/security-4779/"
title: "4779 · Session disconnected"
description: "The client detached from the session. Even with LOGOFF in the table, Windows can keep that session and its processes running on the server."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4779"]
action: "parse-windows"
search_ids: "AccountDomain AccountName ClientName ClientAddress LogonID Security EVTX  Security.evtx LOGOFF"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4778", "name": "4778 · Session reconnected"}, {"slug": "rdp-lsm-24", "name": "24 · RDP session disconnected"}]
fields: "AccountDomain AccountName ClientName ClientAddress LogonID"
---

The client detached from the session. Even with `LOGOFF` in the table, Windows can keep that session and its processes running on the server.

## What to cross-check

Look for 4634 with the same local ID to time the end. If 4778 comes first, show the interval without a connected client separately.
