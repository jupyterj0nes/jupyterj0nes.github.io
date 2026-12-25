---
layout: "masstin-source"
lang: "en"
ref: "ma-flat"
permalink: "/en/artifacts/masstin/flat/"
title: "NXLog and flat JSON · Local and receipt times"
description: "The sample event occurred at 10:30 local time. The two receipt timestamps allow an estimate of a two-hour offset. The result is 08:30 UTC, two seconds before receipt."
system: "JSON"
source_path: "NXLog · SecurityEvent · JSON"
artifacts: ["EventID"]
action: "parser-elastic"
search_ids: "EventID Channel Hostname Computer EventTime EventReceivedTime @timestamp SecurityEvent Sentinel SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "winlogbeat", "name": "Winlogbeat · Computer that generated the event"}, {"slug": "mordor", "name": "OTRF Security Datasets · Mordor JSON"}]
fields: "EventID Channel Hostname Computer EventTime EventReceivedTime @timestamp SecurityEvent Sentinel"
---

The sample event occurred at 10:30 local time. The two receipt timestamps allow an estimate of a two-hour offset. The result is 08:30 UTC, two seconds before receipt.

## What to cross-check

Verify that the receipt times belong to the same document. If both zone and receipt reference are absent, the reader may treat a local timestamp as UTC and report it at the end.
