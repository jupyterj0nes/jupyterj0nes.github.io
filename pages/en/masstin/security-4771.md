---
layout: "masstin-source"
lang: "en"
ref: "ma-security-4771"
permalink: "/en/artifacts/masstin/security-4771/"
title: "4771 · Kerberos pre-authentication failure"
description: "The controller rejected pre-authentication. In the sample, code 0x18 appears in the original record. The masstin row preserves the failure but detail can omit the code."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\Security.evtx"
artifacts: ["4771"]
action: "parse-windows"
search_ids: "Status TargetUserName IpAddress PreAuthType Security EVTX  Security.evtx FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "security-4768", "name": "4768 · Kerberos TGT request"}, {"slug": "security-4625", "name": "4625 · Why a logon failed"}]
fields: "Status TargetUserName IpAddress PreAuthType"
---

The controller rejected pre-authentication. In the sample, code `0x18` appears in the original record. The masstin row preserves the failure but `detail` can omit the code.

## What to cross-check

Check Status and `PreAuthType` in the original before assigning a cause. Compare the times with a later 4768 and the schedule of services that use that account.
