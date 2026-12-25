---
layout: "masstin-source"
lang: "en"
ref: "ma-winlogbeat"
permalink: "/en/artifacts/masstin/winlogbeat/"
title: "Winlogbeat · Computer that generated the event"
description: "On a collector, host.name may name the shipping agent. Masstin prefers winlog.computer_name to place 4624 on FS01 and uses the alternate name only when the former is missing."
system: "JSON"
source_path: "Winlogbeat / Elastic Agent · winlog.*"
artifacts: ["winlog.event_id"]
action: "parser-elastic"
search_ids: "winlog.channel winlog.computer_name winlog.event_id winlog.event_data winlog.user_data @timestamp SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Logon on the destination"}, {"slug": "dump", "name": "evtx_dump · The nested Event object"}]
fields: "winlog.channel winlog.computer_name winlog.event_id winlog.event_data winlog.user_data @timestamp"
---

On a collector, `host.name` may name the shipping agent. Masstin prefers `winlog.computer_name` to place 4624 on FS01 and uses the alternate name only when the former is missing.

## What to cross-check

Compare the channel to the EVTX and keep the original record identifier. If event, machine and time agree, avoid counting the agent and disk copies independently.
