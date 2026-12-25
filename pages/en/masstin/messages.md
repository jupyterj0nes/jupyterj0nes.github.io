---
layout: "masstin-source"
lang: "en"
ref: "ma-messages"
permalink: "/en/artifacts/masstin/messages/"
title: "messages · Unknown SSH user"
description: "This rotation contains only an Invalid user notice. In the absence of a final failure line for that connection, the reader creates an SSH_FAILED row with ssh/invalid-user in detail."
system: "Linux"
source_path: "/var/log/messages"
artifacts: ["SSH_SUCCESS", "SSH_FAILED", "SSH_PREAUTH", "LOGOUT"]
action: "parse-linux"
search_ids: "sshd Invalid user Failed PID FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "secure", "name": "secure · SSH authentication on Red Hat"}, {"slug": "journal", "name": "journald · SSH messages in the binary journal"}]
fields: "sshd Invalid user Failed PID"
---

This rotation contains only an `Invalid` user notice. In the absence of a final failure line for that connection, the reader creates an `SSH_FAILED` row with `ssh/invalid-user` in `detail`.

## What to cross-check

Look for a `Failed` line from that `PID` before adding another failure. Check whether rsyslog also wrote the message to secure or forwarded it from the journal.
