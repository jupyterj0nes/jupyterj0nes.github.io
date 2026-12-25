---
layout: "masstin-source"
lang: "en"
ref: "ma-palo-alto-traffic"
permalink: "/en/artifacts/masstin/palo-alto-traffic/"
title: "PAN-OS · Traffic attributed to a user"
description: "The traffic record preserves flow endpoints and the attributed identity. The rule distinguishes start from end. An end row may be the only record if the policy logs only on termination."
system: "YAML"
source_path: "rules/firewall/palo-alto-traffic.yaml"
artifacts: ["PAN-TRAFFIC-END", "PAN-TRAFFIC-START"]
action: "parse-custom"
search_ids: "srcuser src_ip dst_ip sport dport start end CONNECT firewall"
image: "/assets/images/social/masstin.png"
related: [{"slug": "palo-alto-globalprotect", "name": "GlobalProtect · Portal, authentication and registration"}, {"slug": "sysmon-3", "name": "Sysmon 3 · Process and network connection"}]
fields: "srcuser src_ip dst_ip sport dport start end"
---

The traffic record preserves flow endpoints and the attributed identity. The rule distinguishes start from end. An end row may be the only record if the policy logs only on termination.

## What to cross-check

Recover duration and session ID from the source before placing the first packet. Check for address translation when comparing the record with Sysmon at the destination.
