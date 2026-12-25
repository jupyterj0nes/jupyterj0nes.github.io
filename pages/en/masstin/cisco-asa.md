---
layout: "masstin-source"
lang: "en"
ref: "ma-cisco-asa"
permalink: "/en/artifacts/masstin/cisco-asa/"
title: "Cisco ASA · AAA, management and WebVPN"
description: "The six messages cover AAA results, logins to the appliance and WebVPN sessions. The message number preserves the distinction even when several share SUCCESSFUL_LOGON in the CSV."
system: "YAML"
source_path: "rules/firewall/cisco-asa.yaml"
artifacts: ["ASA-113004", "ASA-113005", "ASA-605004", "ASA-605005", "ASA-716001", "ASA-716002"]
action: "parse-custom"
search_ids: "113004 113005 605004 605005 716001 716002 FAILED_LOGON LOGOFF SUCCESSFUL_LOGON firewall"
image: "/assets/images/social/masstin.png"
related: [{"slug": "cisco-anyconnect", "name": "Cisco AnyConnect · Parent session and SVC channel"}, {"slug": "checkpoint-admin", "name": "Check Point · Administrative access"}]
fields: "113004 113005 605004 605005 716001 716002"
---

The six messages cover AAA results, logins to the appliance and WebVPN sessions. The message number preserves the distinction even when several share `SUCCESSFUL_LOGON` in the CSV.

## What to cross-check

Separate `605004` and `605005` first when counting administrative access. A nearby AAA result can be part of the same request. Check the initiating device for a matching identity and address.
