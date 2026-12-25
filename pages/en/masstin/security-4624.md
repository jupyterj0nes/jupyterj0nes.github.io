---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4624"
permalink: "/en/artifacts/masstin/security-4624/"
title: "4624 · Logon on the destination"
description: "FS01 opened session 0x731 for ana. Type 3 means network access. It cannot identify the service or establish that a desktop was visible. Type 10 denotes a remote interactive logon."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4624"]
action: "parse-windows"
search_ids: "LogonType TargetLogonId IpAddress WorkstationName TargetUserName Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-5140", "name": "5140 · Share access"}, {"slug": "security-4634", "name": "4634 · Session termination"}]
fields: "LogonType TargetLogonId IpAddress WorkstationName TargetUserName"
---

FS01 opened session `0x731` for ana. Type 3 means network access. It cannot identify the service or establish that a desktop was visible. Type 10 denotes a remote interactive logon.

## What to cross-check

Look for 5140 or 5145 with that ID on FS01 to check for share activity. Stay within one boot because Windows can reuse the number.
