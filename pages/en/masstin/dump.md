---
layout: "masstin-source"
lang: "en"
ref: "ma-dump"
permalink: "/en/artifacts/masstin/dump/"
title: "evtx_dump · The nested Event object"
description: "The sample keeps the Event wrapper and stores time in the TimeCreated attributes. The reader normalises values before choosing the Security channel mapper."
system: "JSON"
source_path: "evtx_dump · Event.System"
artifacts: ["EventID"]
action: "parser-elastic"
search_ids: "Event.System Event.EventData TimeCreated #attributes SystemTime SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "veloci", "name": "Velociraptor · Windows events in JSON"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "Event.System Event.EventData TimeCreated #attributes SystemTime"
---

The sample keeps the Event wrapper and stores time in the `TimeCreated` attributes. The reader normalises values before choosing the Security channel mapper.

## What to cross-check

Check Computer and `SystemTime` against a known record. When reviewing partial exports retain UserData objects containing Terminal Services data as well.
