---
layout: "masstin-source"
lang: "en"
ref: "ma-rdpcorecdv-140"
permalink: "/en/artifacts/masstin/rdpcorecdv-140/"
title: "RdpCoreCDV 140 · Address of a failed attempt"
description: "The RdpCoreCDV and 140 pair selects the authentication failure reader. IPString supplies the address. An empty address causes the reader to skip the row."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-RemoteDesktopServices-RdpCoreCDV%4Operational.evtx"
artifacts: ["140"]
action: "parse-windows"
search_ids: "Channel IPString Computer Microsoft-Windows-RemoteDesktopServices-RdpCoreCDV/Operational EVTX RDP FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdpcorecdv-131", "name": "RdpCoreCDV 131 · RDP transport source"}, {"slug": "security-4625", "name": "4625 · Why a logon failed"}]
fields: "Channel IPString Computer"
---

The RdpCoreCDV and `140` pair selects the authentication failure reader. `IPString` supplies the address. An empty address causes the reader to skip the row.

## What to cross-check

Check whether the address belongs to the client or an environment gateway. Report the address seen by the host separately from any address recorded at the gateway.
