---
layout: "masstin-source"
lang: "en"
ref: "ma-openssh-3"
permalink: "/en/artifacts/masstin/openssh-3/"
title: "OpenSSH 3 · sshd error messages"
description: "Here the sshd message reports that the password was rejected. The reader classifies the text in payload. The number 3 alone cannot determine the outcome and also exists in Sysmon."
system: "Windows"
source_path: "Windows\\System32\\winevt\\Logs\\OpenSSH%4Operational.evtx"
artifacts: ["3"]
action: "parse-windows"
search_ids: "payload Execution.ProcessID Channel OpenSSH/Operational EVTX  FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "openssh-4", "name": "OpenSSH 4 · Windows SSH method and session"}, {"slug": "sysmon-3", "name": "Sysmon 3 · Process and network connection"}]
fields: "payload Execution.ProcessID Channel"
---

Here the `sshd` message reports that the password was rejected. The reader classifies the text in `payload`. The number `3` alone cannot determine the outcome and also exists in Sysmon.

## What to cross-check

Look for other lines from the same process on this host. An invalid-user announcement and the ensuing failure can belong to a single attempt. Check the method retained in `detail`.
