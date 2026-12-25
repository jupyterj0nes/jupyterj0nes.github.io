---
layout: "masstin-source"
lang: "en"
ref: "ma-rdpcorecdv-131"
permalink: "/en/artifacts/masstin/rdpcorecdv-131/"
title: "RdpCoreCDV 131 · RDP transport source"
description: "RdpCoreCDV also uses 131. Masstin shares the RdpCoreTS reader and reduces the address and port to a source. The event number alone cannot identify which channel was collected."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-RemoteDesktopServices-RdpCoreCDV%4Operational.evtx"
artifacts: ["131"]
action: "parse-windows"
search_ids: "Channel ClientIP Computer Microsoft-Windows-RemoteDesktopServices-RdpCoreCDV/Operational EVTX RDP CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdpcorecdv-140", "name": "RdpCoreCDV 140 · Address of a failed attempt"}, {"slug": "rdpcorets-131", "name": "RdpCoreTS 131 · TCP connection accepted"}]
fields: "Channel ClientIP Computer"
---

RdpCoreCDV also uses `131`. Masstin shares the RdpCoreTS reader and reduces the address and port to a source. The event number alone cannot identify which channel was collected.

## What to cross-check

Retain `Channel` and `log_filename` when combining exports from a virtual desktop and its infrastructure. Verify which host recorded the event before assigning it to a session.
