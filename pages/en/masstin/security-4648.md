---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4648"
permalink: "/en/artifacts/masstin/security-4648/"
title: "4648 · Explicit credentials"
description: "On WS01, a process in the session of luis presented the account ana for FS01. ID 0x415 belongs to luis on WS01. TargetServerName supplies the destination when it names another machine."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4648"]
action: "parse-windows"
search_ids: "TargetServerName SubjectLogonId SubjectUserName TargetUserName ProcessName Security EVTX  Security.evtx CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Logon on the destination"}, {"slug": "security-4625", "name": "4625 · Why a logon failed"}]
fields: "TargetServerName SubjectLogonId SubjectUserName TargetUserName ProcessName"
---

On WS01, a process in the session of luis presented the account ana for FS01. ID `0x415` belongs to luis on WS01. `TargetServerName` supplies the destination when it names another machine.

## What to cross-check

First find the 4624 that opened `0x415` on WS01. Then check FS01 for a 4624 or 4625 for ana from that source. The session number on WS01 does not carry over to FS01.
