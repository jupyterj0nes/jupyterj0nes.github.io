---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4768"
permalink: "/en/artifacts/masstin/security-4768/"
title: "4768 · Kerberos TGT request"
description: "DC01 received a request for a ticket-granting ticket. In the example Status is 0x0 and masstin classifies it as successful. The row points to the controller even if the user later accesses another server."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4768"]
action: "parse-windows"
search_ids: "Status TargetUserName IpAddress ServiceName Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4769", "name": "4769 · Kerberos service ticket"}, {"slug": "security-4771", "name": "4771 · Kerberos pre-authentication failure"}]
fields: "Status TargetUserName IpAddress ServiceName"
---

DC01 received a request for a ticket-granting ticket. In the example Status is `0x0` and masstin classifies it as successful. The row points to the controller even if the user later accesses another server.

## What to cross-check

Look for 4769 requests by the same account and address. A lone `4768` places the exchange at the KDC. Which service was used remains an open question.
