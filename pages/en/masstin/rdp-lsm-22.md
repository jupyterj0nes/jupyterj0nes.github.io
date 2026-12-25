---
layout: "masstin-source"
lang: "en"
ref: "ma-rdp-lsm-22"
permalink: "/en/artifacts/masstin/rdp-lsm-22/"
title: "22 · RDP shell start notification"
description: "The session manager received the shell start notification. The CSV gives it the same category as 21. Counting both as separate user logons duplicates a single access."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx"
artifacts: ["22"]
action: "parse-windows"
search_ids: "SessionID User Address Microsoft-Windows-TerminalServices-LocalSessionManager/Operational EVTX RDP SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdp-lsm-21", "name": "21 · LocalSessionManager session logon"}, {"slug": "rdp-lsm-24", "name": "24 · RDP session disconnected"}]
fields: "SessionID User Address"
---

The session manager received the shell start notification. The CSV gives it the same category as 21. Counting both as separate user logons duplicates a single access.

## What to cross-check

Measure the delay from 21 with the same `SessionID`. Use process creation records on the destination to find out which program actually ran.
