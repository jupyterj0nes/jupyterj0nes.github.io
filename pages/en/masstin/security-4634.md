---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4634"
permalink: "/en/artifacts/masstin/security-4634/"
title: "4634 · Session termination"
description: "The closing event often lacks a source address. In this example masstin takes it from the earlier 4624 on FS01. The value 0x731 is meaningful only on the machine that opened the session."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4634"]
action: "parse-windows"
search_ids: "TargetLogonId TargetUserName LogonType Security EVTX  Security.evtx LOGOFF"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Logon on the destination"}, {"slug": "security-4647", "name": "4647 · User-initiated logoff"}]
fields: "TargetLogonId TargetUserName LogonType"
---

The closing event often lacks a source address. In this example masstin takes it from the earlier 4624 on FS01. The value `0x731` is meaningful only on the machine that opened the session.

## What to cross-check

The sample includes both records. An isolated closing record with no source can drop out of the table. Subtract their timestamps to measure session lifetime. The user may have been idle for part of it.
