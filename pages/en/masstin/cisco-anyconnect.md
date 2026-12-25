---
layout: "masstin-source"
lang: "en"
ref: "ma-cisco-anyconnect"
permalink: "/en/artifacts/masstin/cisco-anyconnect/"
title: "Cisco AnyConnect · Parent session and SVC channel"
description: "Messages 113039 and 722022 may describe a parent session and the establishment of its channel. Both can reach the table as successes during one login."
system: "YAML"
source_path: "rules/vpn/cisco-anyconnect.yaml"
artifacts: ["ASA-113039", "ASA-722022", "ASA-722023", "ASA-113019"]
action: "parse-custom"
search_ids: "113039 722022 722023 113019 SVC LOGOFF SUCCESSFUL_LOGON vpn"
image: "/assets/images/social/masstin.png"
related: [{"slug": "cisco-asa", "name": "Cisco ASA · AAA, management and WebVPN"}, {"slug": "security-4624", "name": "4624 · Logon on the destination"}]
fields: "113039 722022 722023 113019 SVC"
---

Messages `113039` and `722022` may describe a parent session and the establishment of its channel. Both can reach the table as successes during one login.

## What to cross-check

Compare group, user and address before counting sessions. Check the `SVC` close `722023` against the `113019` termination summary to establish which interval you are measuring.
