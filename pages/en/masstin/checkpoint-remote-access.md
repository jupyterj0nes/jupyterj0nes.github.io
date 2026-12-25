---
layout: "masstin-source"
lang: "en"
ref: "ma-checkpoint-remote-access"
permalink: "/en/artifacts/masstin/checkpoint-remote-access/"
title: "Check Point · Remote access VPN"
description: "The rule identifies remote access in concentrator messages. The destination in this row is the gateway. A later connection to an internal server may appear in a different record."
system: "YAML"
source_path: "rules/vpn/checkpoint-remote-access.yaml"
artifacts: ["CP-RA-LOGIN-FAIL", "CP-RA-LOGIN", "CP-RA-LOGOUT"]
action: "parse-custom"
search_ids: "hostname user src login logout FAILED_LOGON LOGOFF SUCCESSFUL_LOGON vpn"
image: "/assets/images/social/masstin.png"
related: [{"slug": "checkpoint-admin", "name": "Check Point · Administrative access"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "hostname user src login logout"
---

The rule identifies remote access in concentrator messages. The destination in this row is the gateway. A later connection to an internal server may appear in a different record.

## What to cross-check

Match the identity to the tunnel address allocation during that interval. Keep separate assignment periods across reconnects to avoid attributing one address to two users.
