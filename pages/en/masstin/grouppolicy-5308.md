---
layout: "masstin-source"
lang: "en"
ref: "ma-grouppolicy-5308"
permalink: "/en/artifacts/masstin/grouppolicy-5308/"
title: "Group Policy 5308 · Controller name and IP"
description: "WS01 reported finding DC01.lab.example at 192.0.2.10. This describes the controller located by WS01. Assigning the address to the reporting computer would invert the relationship."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Microsoft-Windows-GroupPolicy%4Operational.evtx"
artifacts: ["5308"]
action: "parse-windows"
search_ids: "DCName DCIPAddress Computer Microsoft-Windows-GroupPolicy/Operational EVTX"
image: "/assets/images/social/masstin.png"
related: [{"slug": "system", "name": "SYSTEM · Host identity and DHCP lease"}, {"slug": "security-4768", "name": "4768 · Kerberos TGT request"}]
fields: "DCName DCIPAddress Computer"
---

WS01 reported finding DC01.lab.example at 192.0.2.10. This describes the controller located by WS01. Assigning the address to the reporting computer would invert the relationship.

## What to cross-check

Open `hosts` in the `.masstin` file beside the CSV. Look for `kind` equal to `locator` and inspect the interval. A CSV with no session rows can still have a valid address mapping alongside it.
