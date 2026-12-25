---
layout: "masstin-source"
lang: "en"
ref: "ma-rdp-lsm-24"
permalink: "/en/artifacts/masstin/rdp-lsm-24/"
title: "24 · RDP session disconnected"
description: "The client disconnected from session 4. Masstin maps 24 to LOGOFF in the table. The desktop and its applications may still be active."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx"
artifacts: ["24"]
action: "parse-windows"
search_ids: "User Address SessionID Microsoft-Windows-TerminalServices-LocalSessionManager/Operational EVTX RDP LOGOFF"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdp-lsm-25", "name": "25 · Reconnection to an existing desktop"}, {"slug": "security-4779", "name": "4779 · Session disconnected"}]
fields: "User Address SessionID"
---

The client disconnected from session 4. Masstin maps `24` to `LOGOFF` in the table. The desktop and its applications may still be active.

## What to cross-check

Follow the same session number to 25. For the actual logoff check event 23 in the original EVTX. Version 1.5.3 does not include 23 in the events it reads from this channel.
