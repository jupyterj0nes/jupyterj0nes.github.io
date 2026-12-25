---
layout: "masstin-source"
lang: "en"
ref: "ma-fortinet-fortigate"
permalink: "/en/artifacts/masstin/fortinet-fortigate/"
title: "FortiGate · Admin access and user authentication"
description: "Administrative rows describe access to the appliance. User authentication can come from another service on the same FortiGate. The event label separates these activities."
system: "YAML"
source_path: "rules/firewall/fortinet-fortigate.yaml"
artifacts: ["FORTI-ADMIN-LOGIN", "FORTI-ADMIN-LOGIN-FAIL", "FORTI-ADMIN-LOGOUT", "FORTI-USER-AUTH"]
action: "parse-custom"
search_ids: "devname user srcip action status FAILED_LOGON LOGOFF SUCCESSFUL_LOGON firewall"
image: "/assets/images/social/masstin.png"
related: [{"slug": "fortinet-ssl-vpn", "name": "FortiGate · SSL VPN tunnel lifetime"}, {"slug": "checkpoint-admin", "name": "Check Point · Administrative access"}]
fields: "devname user srcip action status"
---

Administrative rows describe access to the appliance. User authentication can come from another service on the same FortiGate. The event label separates these activities.

## What to cross-check

Check the device, interface and virtual domain in the source. If that account also appears in SSL VPN, find evidence of tunnel establishment before linking the sessions.
