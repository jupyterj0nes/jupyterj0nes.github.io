---
layout: "masstin-source"
lang: "en"
ref: "ma-tasks"
permalink: "/en/artifacts/masstin/tasks/"
title: "Scheduled tasks · Author in the XML definition"
description: "Given the author WS01\\ana the reader proposes WS01 as source and ana as account. The prefix could also be a domain. Date comes from the task registration XML and can lack a time zone."
system: "Windows"
source_path: "Windows\\System32\\Tasks\\* · XML"
artifacts: ["SCHTASK"]
action: "parse-windows"
search_ids: "RegistrationInfo Author Date Command"
image: "/assets/images/social/masstin.png"
related: [{"slug": "system", "name": "SYSTEM · Host identity and DHCP lease"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "RegistrationInfo Author Date Command"
---

Given the author `WS01\ana` the reader proposes WS01 as source and ana as account. The prefix could also be a domain. `Date` comes from the task registration XML and can lack a time zone.

## What to cross-check

Check the name against the host inventory and Task Scheduler log. Separate author, run-as principal and observed actions. Neither `Author` nor `Command` establishes that the task ran.

## Example with fictional data

The XML on FS01 lists `Author=LAB\ana`. Inventory identifies LAB as a domain and the task principal is a service account. If the graph draws a line from LAB to FS01, leave the origin unconfirmed. Look for a logon record identifying the client computer.
