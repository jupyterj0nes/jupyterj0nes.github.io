---
layout: "masstin-source"
lang: "en"
ref: "ma-checkpoint-admin"
permalink: "/en/artifacts/masstin/checkpoint-admin/"
title: "Check Point · Administrative access"
description: "The rule distinguishes administrative login, rejection and entry into Expert. The device name or syslog header helps identify which system recorded the change."
system: "YAML"
source_path: "rules/firewall/checkpoint-admin.yaml"
artifacts: ["CP-ADMIN-LOGIN-FAIL", "CP-ADMIN-LOGIN", "CP-EXPERT-LOGIN"]
action: "parse-custom"
search_ids: "device_name syslog_host administrator Expert FAILED_LOGON SUCCESSFUL_LOGON firewall"
image: "/assets/images/social/masstin.png"
related: [{"slug": "checkpoint-remote-access", "name": "Check Point · Remote access VPN"}, {"slug": "fortinet-fortigate", "name": "FortiGate · Admin access and user authentication"}]
fields: "device_name syslog_host administrator Expert"
---

The rule distinguishes administrative login, rejection and entry into `Expert`. The device name or syslog header helps identify which system recorded the change.

## What to cross-check

Compare the source with management logs. Entry into `Expert` following login may belong to the same administrative session. Document any configuration changes separately.
