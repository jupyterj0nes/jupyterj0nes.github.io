---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4776"
permalink: "/en/artifacts/masstin/security-4776/"
title: "4776 · NTLM credential validation"
description: "The validating computer appears in dst_computer. For a domain account that may be DC01. Workstation is the source name reported to the validator. The event lacks the client IP."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4776"]
action: "parse-windows"
search_ids: "Workstation Status TargetUserName Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4624", "name": "4624 · Logon on the destination"}, {"slug": "system", "name": "SYSTEM · Host identity and DHCP lease"}]
fields: "Workstation Status TargetUserName"
---

The validating computer appears in `dst_computer`. For a domain account that may be DC01. `Workstation` is the source name reported to the validator. The event lacks the client IP.

## What to cross-check

Retain Status and look for the logon on the server providing the service. Resolving WS01 today may produce a different address from the one it held during the incident.
