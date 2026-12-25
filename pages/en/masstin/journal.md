---
layout: "masstin-source"
lang: "en"
ref: "ma-journal"
permalink: "/en/artifacts/masstin/journal/"
title: "journald · SSH messages in the binary journal"
description: "The reader extracts sshd messages from binary journal files, including those ending in .journal~. An Accepted and a Disconnected line can mark the beginning and end of the same process."
system: "Linux"
source_path: "/var/log/journal/ · /run/log/journal/ · *.journal · *.journal~"
artifacts: ["SSH_SUCCESS", "SSH_FAILED", "SSH_PREAUTH", "LOGOUT"]
action: "parse-linux"
search_ids: "MESSAGE _PID _COMM SYSLOG_IDENTIFIER __REALTIME_TIMESTAMP"
image: "/assets/images/social/masstin.png"
related: [{"slug": "auth", "name": "auth.log · Key accepted by sshd"}, {"slug": "secure", "name": "secure · SSH authentication on Red Hat"}]
fields: "MESSAGE _PID _COMM SYSLOG_IDENTIFIER __REALTIME_TIMESTAMP"
---

The reader extracts `sshd` messages from binary journal files, including those ending in .journal~. An Accepted and a Disconnected line can mark the beginning and end of the same process.

## What to cross-check

Check which files came from /run and which came from /var. If secure repeats the message, compare PID, time and address. Two storage locations can preserve one login.

## Example with fictional data

LN01 has two `Accepted` messages for ana from `192.0.2.15` at 08:30:00 UTC. The journal has `_PID=824` and auth.log shows `sshd[824]`. If the source port and authentication method also match, count one authentication with two sources.
