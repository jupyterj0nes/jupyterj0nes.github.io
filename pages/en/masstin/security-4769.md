---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4769"
permalink: "/en/artifacts/masstin/security-4769/"
title: "4769 · Kerberos service ticket"
description: "Here dst_computer is DC01 while detail contains FS01$. The former issues the ticket and the latter is the recorded service name. Several services can use one machine account."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4769"]
action: "parse-windows"
search_ids: "ServiceName Status TargetUserName IpAddress Security EVTX  Security.evtx SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4768", "name": "4768 · Kerberos TGT request"}, {"slug": "security-5145", "name": "5145 · SMB object access check"}]
fields: "ServiceName Status TargetUserName IpAddress"
---

Here `dst_computer` is DC01 while `detail` contains `FS01$`. The former issues the ticket and the latter is the recorded service name. Several services can use one machine account.

## What to cross-check

Compare the account and address with a 4624 on FS01. Establishing access to a share requires further evidence. The ticket could have stayed in the cache unused.
