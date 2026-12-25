---
layout: "masstin-source"
lang: "en"
ref: "ma-zscaler-zpa"
permalink: "/en/artifacts/masstin/zscaler-zpa/"
title: "Zscaler ZPA · Session and application connection"
description: "User authentication and application connection generate different records. The destination can be a service node in one row and a server name or IP in the next."
system: "YAML"
source_path: "rules/json/zscaler-zpa.yaml"
artifacts: ["ZPA-AUTH", "ZPA-AUTH-FAIL", "ZPA-DISCONNECT", "ZPA-CONNECT"]
action: "parse-custom"
search_ids: "UserStatus UserActivity server_ip host zen CONNECT FAILED_LOGON LOGOFF SUCCESSFUL_LOGON json"
image: "/assets/images/social/masstin.png"
related: [{"slug": "cloudflare-access", "name": "Cloudflare Access · Application access decision"}, {"slug": "palo-alto-traffic", "name": "PAN-OS · Traffic attributed to a user"}]
fields: "UserStatus UserActivity server_ip host zen"
---

User authentication and application connection generate different records. The destination can be a service node in one row and a server name or IP in the next.

## What to cross-check

Separate `ZPA-AUTH` and `ZPA-CONNECT` when reconstructing the sequence. Check identity and time against the application access log to establish an application session.
