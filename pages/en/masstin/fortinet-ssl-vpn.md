---
layout: "masstin-source"
lang: "en"
ref: "ma-fortinet-ssl-vpn"
permalink: "/en/artifacts/masstin/fortinet-ssl-vpn/"
title: "FortiGate · SSL VPN tunnel lifetime"
description: "The gateway may record both a public source address and an internal tunnel address. The rule separates login failures from tunnel establishment and teardown."
system: "YAML"
source_path: "rules/vpn/fortinet-ssl-vpn.yaml"
artifacts: ["FORTI-VPN-TUNNEL-UP", "FORTI-VPN-LOGIN-FAIL", "FORTI-VPN-TUNNEL-DOWN"]
action: "parse-custom"
search_ids: "devname remip tunnelip tunnelid tunnel-up tunnel-down FAILED_LOGON LOGOFF SUCCESSFUL_LOGON vpn"
image: "/assets/images/social/masstin.png"
related: [{"slug": "fortinet-fortigate", "name": "FortiGate · Admin access and user authentication"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "devname remip tunnelip tunnelid tunnel-up tunnel-down"
---

The gateway may record both a public source address and an internal tunnel address. The rule separates login failures from tunnel establishment and teardown.

## What to cross-check

Recover the tunnel ID when available. Compare Windows logons using the address visible to the server during the lease. Retain the public address with the VPN evidence.
