---
layout: "masstin-source"
lang: "en"
ref: "ma-rdp-lsm-25"
permalink: "/en/artifacts/masstin/rdp-lsm-25/"
title: "25 · Reconnection to an existing desktop"
description: "Event 25 records a return to an existing session. The row carries SUCCESSFUL_LOGON again. When counting new sessions distinguish this return from the initial 21."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx"
artifacts: ["25"]
action: "parse-windows"
search_ids: "SessionID User Address Microsoft-Windows-TerminalServices-LocalSessionManager/Operational EVTX RDP SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdp-lsm-24", "name": "24 · RDP session disconnected"}, {"slug": "security-4778", "name": "4778 · Session reconnected"}]
fields: "SessionID User Address"
---

Event `25` records a return to an existing session. The row carries `SUCCESSFUL_LOGON` again. When counting new sessions distinguish this return from the initial 21.

## What to cross-check

Compare Address with the last 24 for the same server and session. Check an IP change against 4778 and address allocation records before attributing it to a different person.
