---
layout: "masstin-source"
lang: "en"
ref: "ma-openvpn"
permalink: "/en/artifacts/masstin/openvpn/"
title: "OpenVPN · Authentication and peer establishment"
description: "The rule can recognise acceptance, rejection, peer establishment and client departure. A peer initiation notice and user validation belong to different stages."
system: "YAML"
source_path: "rules/vpn/openvpn.yaml"
artifacts: ["OPENVPN-AUTH-SUCC", "OPENVPN-AUTH-FAIL", "OPENVPN-PEER-INIT", "OPENVPN-CLIENT-EXIT"]
action: "parse-custom"
search_ids: "AUTH Peer Connection Initiated client-instance user FAILED_LOGON LOGOFF SUCCESSFUL_LOGON vpn"
image: "/assets/images/social/masstin.png"
related: [{"slug": "auth", "name": "auth.log · Key accepted by sshd"}, {"slug": "user-login", "name": "Audit USER_LOGIN · Login outcome"}]
fields: "AUTH Peer Connection Initiated client-instance user"
---

The rule can recognise acceptance, rejection, peer establishment and client departure. A peer initiation notice and user validation belong to different stages.

## What to cross-check

Link the real and virtual addresses using the server’s allocation or status records. When disconnect messages are missing, record the collection end time.
