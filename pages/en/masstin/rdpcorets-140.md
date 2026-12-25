---
layout: "masstin-source"
lang: "en"
ref: "ma-rdpcorets-140"
permalink: "/en/artifacts/masstin/rdpcorets-140/"
title: "RdpCoreTS 140 · NLA failure"
description: "Masstin takes the address from IPString. The reader supplies the NLA description in detail. It has no account name from this event."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-RemoteDesktopServices-RdpCoreTS%4Operational.evtx"
artifacts: ["140"]
action: "parse-windows"
search_ids: "IPString Computer Microsoft-Windows-RemoteDesktopServices-RdpCoreTS/Operational EVTX RDP FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4625", "name": "4625 · Why a logon failed"}, {"slug": "rdpcorets-131", "name": "RdpCoreTS 131 · TCP connection accepted"}]
fields: "IPString Computer"
---

Masstin takes the address from `IPString`. The reader supplies the NLA description in `detail`. It has no account name from this event.

## What to cross-check

Compare the time and destination with 4625 records. When multiple users share an IP, keep unattributed attempts separate until another identifier links them.
