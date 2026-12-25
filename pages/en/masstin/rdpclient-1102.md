---
layout: "masstin-source"
lang: "en"
ref: "ma-rdpclient-1102"
permalink: "/en/artifacts/masstin/rdpclient-1102/"
title: "1102 · Outbound RDP connection address"
description: "This 1102 belongs to the Terminal Services client. It marks the start of a multi-transport connection. The same number in Security has an entirely different meaning."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-TerminalServices-RDPClient%4Operational.evtx"
artifacts: ["1102"]
action: "parse-windows"
search_ids: "Channel Value Computer Microsoft-Windows-TerminalServices-RDPClient/Operational EVTX RDP CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "rdpclient-1024", "name": "1024 · Requested RDP target"}, {"slug": "rdpcorets-131", "name": "RdpCoreTS 131 · TCP connection accepted"}]
fields: "Channel Value Computer"
---

This `1102` belongs to the Terminal Services client. It marks the start of a multi-transport connection. The same number in Security has an entirely different meaning.

## What to cross-check

Compare the address in `Value` with the name in 1024 and check the time on the destination. An export that omits the channel loses the distinction between the two `1102` events.
