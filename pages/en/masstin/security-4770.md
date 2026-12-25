---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4770"
permalink: "/en/artifacts/masstin/security-4770/"
title: "4770 · Ticket renewal"
description: "The timestamp on DC01 belongs to a service ticket renewal. Masstin keeps the service in detail and uses the same success category as for other Kerberos operations."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4770"]
action: "parse-windows"
search_ids: "ServiceName IpAddress TargetUserName Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4769", "name": "4769 · Kerberos service ticket"}, {"slug": "security-4634", "name": "4634 · Session termination"}]
fields: "ServiceName IpAddress TargetUserName"
---

The timestamp on DC01 belongs to a service ticket renewal. Masstin keeps the service in `detail` and uses the same success category as for other Kerberos operations.

## What to cross-check

Go back to the 4769 for that service and check the lifetime of the server session. Separate renewals when counting new connections or the total will be inflated.
