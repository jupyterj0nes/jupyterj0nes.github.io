---
layout: "masstin-source"
lang: "en"
ref: "ma-veloci"
permalink: "/en/artifacts/masstin/veloci/"
title: "Velociraptor · Windows events in JSON"
description: "Here System is at the root and EventID is an object containing Value. The sample time is in Unix seconds. Masstin reconstructs the same 4624 as in the evtx_dump sample."
system: "JSON"
source_path: "Velociraptor · System.EventID.Value"
artifacts: ["EventID.Value"]
action: "parser-elastic"
search_ids: "System.EventID.Value System.Channel System.Computer EventData SystemTime SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "dump", "name": "evtx_dump · The nested Event object"}, {"slug": "winlogbeat", "name": "Winlogbeat · Computer that generated the event"}]
fields: "System.EventID.Value System.Channel System.Computer EventData SystemTime"
---

Here System is at the root and EventID is an object containing Value. The sample time is in Unix seconds. Masstin reconstructs the same 4624 as in the evtx_dump sample.

## What to cross-check

Compare the UTC instant and `logon_id` from the two samples. If the collector adds acquisition metadata, retain its timestamp separately from the Windows event time.
