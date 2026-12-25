---
layout: "masstin-source"
lang: "en"
ref: "ma-cloudflare-access"
permalink: "/en/artifacts/masstin/cloudflare-access/"
title: "Cloudflare Access · Application access decision"
description: "The rule uses the application as destination. A denial records an access decision. The table’s FAILED_LOGON value cannot establish that the identity provider rejected a password."
system: "YAML"
source_path: "rules/json/cloudflare-access.yaml"
artifacts: ["CF-ACCESS-DENIED", "CF-ACCESS-LOGIN", "CF-ACCESS-LOGOUT"]
action: "parse-custom"
search_ids: "AccessRequests AppDomain Email Action Allowed IPAddress FAILED_LOGON LOGOFF SUCCESSFUL_LOGON json"
image: "/assets/images/social/masstin.png"
related: [{"slug": "zscaler-zpa", "name": "Zscaler ZPA · Session and application connection"}, {"slug": "squid", "name": "Squid · Requests and CONNECT tunnels"}]
fields: "AccessRequests AppDomain Email Action Allowed IPAddress"
---

The rule uses the application as destination. A denial records an access decision. The table’s `FAILED_LOGON` value cannot establish that the identity provider rejected a password.

## What to cross-check

Find the decision and policy in the original document. Compare application request logs with the decision time to establish whether the user reached the application.
