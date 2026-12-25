---
layout: "masstin-source"
lang: "en"
ref: "ma-openssh-4"
permalink: "/en/artifacts/masstin/openssh-4/"
title: "OpenSSH 4 · Windows SSH method and session"
description: "Accepted publickey links ana with 192.0.2.15. The sample supplies PID 802. Here logon_id identifies the sshd process and uses a different numbering scheme from Security."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\OpenSSH%4Operational.evtx"
artifacts: ["4"]
action: "parse-windows"
search_ids: "payload Execution.ProcessID Channel OpenSSH/Operational EVTX  SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "openssh-3", "name": "OpenSSH 3 · sshd error messages"}, {"slug": "auth", "name": "auth.log · Key accepted by sshd"}]
fields: "payload Execution.ProcessID Channel"
---

Accepted publickey links ana with 192.0.2.15. The sample supplies PID 802. Here `logon_id` identifies the `sshd` process and uses a different numbering scheme from Security.

## What to cross-check

Locate the disconnect for that PID within the connection interval. A message without an outcome can become `CONNECT` even when it also carries ID `4`.
