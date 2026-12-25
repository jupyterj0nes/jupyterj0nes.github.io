---
layout: "masstin-source"
lang: "en"
ref: "ma-rdp-lsm-21"
permalink: "/en/artifacts/masstin/rdp-lsm-21/"
title: "21 · LocalSessionManager session logon"
description: "FS01 assigned session 4 to LAB\\ana. Here logon_id holds the Terminal Services session number. It cannot be matched numerically to the hexadecimal TargetLogonId in Security."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-LocalSessionManager%4Operational.evtx"
artifacts: ["21"]
action: "parse-windows"
search_ids: "Address User SessionID Param1 Microsoft-Windows-TerminalServices-LocalSessionManager/Operational EVTX RDP SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdp-lsm-22", "name": "22 · RDP shell start notification"}, {"slug": "rdp-rcm-1149", "name": "1149 · RemoteConnectionManager authentication"}]
fields: "Address User SessionID Param1"
---

FS01 assigned session 4 to `LAB\ana`. Here `logon_id` holds the Terminal Services session number. It cannot be matched numerically to the hexadecimal `TargetLogonId` in Security.

## What to cross-check

Use the account, address and timing to find the corresponding 4624. To check for shell startup, use the same `SessionID` in event 22 on the server.
