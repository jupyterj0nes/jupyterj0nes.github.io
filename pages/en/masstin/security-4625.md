---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4625"
permalink: "/en/artifacts/masstin/security-4625/"
title: "4625 · Why a logon failed"
description: "The sample has a generic failure in Status and a specific reason in SubStatus. The reader translates 0xc000006a into detail. If the second code is missing, leave the cause unresolved."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4625"]
action: "parse-windows"
search_ids: "Status SubStatus LogonType TargetUserName IpAddress Security EVTX  Security.evtx FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Logon on the destination"}, {"slug": "security-4776", "name": "4776 · NTLM credential validation"}]
fields: "Status SubStatus LogonType TargetUserName IpAddress"
---

The sample has a generic failure in Status and a specific reason in `SubStatus`. The reader translates `0xc000006a` into `detail`. If the second code is missing, leave the cause unresolved.

## What to cross-check

Group by account, source, destination and logon type. Check for a later 4624 with those same attributes. Timing alone can conflate clients behind a shared address.
