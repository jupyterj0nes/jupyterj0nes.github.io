---
layout: "masstin-source"
lang: "en"
ref: "ma-mordor"
permalink: "/en/artifacts/masstin/mordor/"
title: "OTRF Security Datasets · Mordor JSON"
description: "This rule selects a subset of flat JSON from the practice datasets. It retains Windows IDs and handles Sysmon connections separately. Repeated numeric IDs require checking the provider."
system: "YAML"
source_path: "rules/json/mordor.yaml"
artifacts: ["3", "4624", "4625", "4648", "4634", "4647", "5140"]
action: "parse-custom"
search_ids: "EventID Hostname @timestamp IpAddress TargetUserName CONNECT FAILED_LOGON LOGOFF SUCCESSFUL_LOGON json"
image: "/assets/images/social/masstin.png"
related: [{"slug": "flat", "name": "NXLog and flat JSON · Local and receipt times"}, {"slug": "sysmon-3", "name": "Sysmon 3 · Process and network connection"}]
fields: "EventID Hostname @timestamp IpAddress TargetUserName"
---

This rule selects a subset of flat JSON from the practice datasets. It retains Windows IDs and handles Sysmon connections separately. Repeated numeric IDs require checking the provider.

## What to cross-check

Process a copy through the flat JSON reader and compare fields, time and direction. If both readers recognise the same document, choose one output for counting.
