---
layout: "masstin-source"
lang: "en"
ref: "ma-palo-alto-globalprotect"
permalink: "/en/artifacts/masstin/palo-alto-globalprotect/"
title: "GlobalProtect · Portal, authentication and registration"
description: "The portal stage and gateway registration can generate several success rows. Each event takes its destination from the component that generated it. Client registration and authentication can belong to a single access."
system: "YAML"
source_path: "rules/vpn/palo-alto-globalprotect.yaml"
artifacts: ["GP-GW-AUTH-SUCC", "GP-GW-REGIST-SUCC", "GP-AUTH-FAIL", "GP-GW-LOGOUT", "GP-PORTAL-AUTH-SUCC"]
action: "parse-custom"
search_ids: "portal_name gateway_name object_name srcuser FAILED_LOGON LOGOFF SUCCESSFUL_LOGON vpn"
image: "/assets/images/social/masstin.png"
related: [{"slug": "palo-alto-traffic", "name": "PAN-OS · Traffic attributed to a user"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "portal_name gateway_name object_name srcuser"
---

The portal stage and gateway registration can generate several success rows. Each event takes its destination from the component that generated it. Client registration and authentication can belong to a single access.

## What to cross-check

Order by user, host and time. Distinguish the external address from the assigned address and check gateway traffic before associating the access with a particular server.
