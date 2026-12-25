---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4647"
permalink: "/en/artifacts/masstin/security-4647/"
title: "4647 · User-initiated logoff"
description: "Windows recorded a request to log off. The session may disappear later. The reader also labels 4634 as LOGOFF, so retain the original event number."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4647"]
action: "parse-windows"
search_ids: "TargetLogonId TargetDomainName TargetUserName Security EVTX  Security.evtx LOGOFF"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4634", "name": "4634 · Session termination"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "TargetLogonId TargetDomainName TargetUserName"
---

Windows recorded a request to log off. The session may disappear later. The reader also labels 4634 as `LOGOFF`, so retain the original event number.

## What to cross-check

The 4624 in the sample supplies the source. If 4634 also appears for that host and `logon_id`, record one session with two closing timestamps. Counting both as separate departures doubles the total.
