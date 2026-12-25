---
layout: "masstin-source"
lang: "en"
ref: "ma-rdp-rcm-1149"
permalink: "/en/artifacts/masstin/rdp-rcm-1149/"
title: "1149 · RemoteConnectionManager authentication"
description: "In the sample Param1 contains the account, Param2 the domain and Param3 the client address. The reader also handles records with UserName and ClientName. The significance of this stage depends on the version and NLA."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-RemoteConnectionManager%4Operational.evtx"
artifacts: ["1149"]
action: "parse-windows"
search_ids: "Param1 Param2 Param3 UserName ClientName Microsoft-Windows-TerminalServices-RemoteConnectionManager/Operational EVTX RDP SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdp-lsm-21", "name": "21 · LocalSessionManager session logon"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "Param1 Param2 Param3 UserName ClientName"
---

In the sample `Param1` contains the account, `Param2` the domain and `Param3` the client address. The reader also handles records with `UserName` and `ClientName`. The significance of this stage depends on the version and NLA.

## What to cross-check

Look for a type 10 logon in 4624 and LocalSessionManager 21 to place the user in an interactive session. Without 22, check other evidence for the desktop shell starting.
