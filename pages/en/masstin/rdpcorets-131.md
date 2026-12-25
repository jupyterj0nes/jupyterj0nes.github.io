---
layout: "masstin-source"
lang: "en"
ref: "ma-rdpcorets-131"
permalink: "/en/artifacts/masstin/rdpcorets-131/"
title: "RdpCoreTS 131 · TCP connection accepted"
description: "The server accepted a TCP transport connection from ClientIP. The reader removes the ephemeral port, which is why 52118 disappears from src_ip."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-RemoteDesktopServices-RdpCoreTS%4Operational.evtx"
artifacts: ["131"]
action: "parse-windows"
search_ids: "ClientIP Computer Microsoft-Windows-RemoteDesktopServices-RdpCoreTS/Operational EVTX RDP CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdpcorets-140", "name": "RdpCoreTS 140 · NLA failure"}, {"slug": "rdp-rcm-1149", "name": "1149 · RemoteConnectionManager authentication"}]
fields: "ClientIP Computer"
---

The server accepted a TCP transport connection from `ClientIP`. The reader removes the ephemeral port, which is why 52118 disappears from `src_ip`.

## What to cross-check

Keep the original port for concurrent connections from one IP. Use 1149 and 21 to check whether the sequence progressed to an account and a session.
