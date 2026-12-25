---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4778"
permalink: "/en/artifacts/masstin/security-4778/"
title: "4778 · Session reconnected"
description: "An existing session was reconnected. AccountName, ClientName and ClientAddress supply the account and source. The reader supplies type 10 when the original type is absent."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4778"]
action: "parse-windows"
search_ids: "LogonID AccountName ClientName ClientAddress SessionName Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4779", "name": "4779 · Session disconnected"}, {"slug": "rdp-lsm-25", "name": "25 · Reconnection to an existing desktop"}]
fields: "LogonID AccountName ClientName ClientAddress SessionName"
---

An existing session was reconnected. `AccountName`, `ClientName` and `ClientAddress` supply the account and source. The reader supplies type 10 when the original type is absent.

## What to cross-check

Compare the source with the preceding 4779 for the same `LogonID`. If it changed, check the session name and the address in LocalSessionManager 25. RDP session IDs have a separate numbering scheme.
