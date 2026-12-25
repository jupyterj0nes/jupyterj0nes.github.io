---
layout: "masstin-source"
lang: "en"
ref: "ma-user-start"
permalink: "/en/artifacts/masstin/user-start/"
title: "Audit USER_START · Linking PID and session"
description: "A successful opening with a valid PID and session can associate the process with ses. The reader keeps that link for outbound connections. USER_START adds no separate logon to the CSV."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_START"
artifacts: ["USER_START"]
action: "parse-linux"
search_ids: "pid ses addr res msg"
image: "/assets/images/social/masstin.png"
related: [{"slug": "audit-connect", "name": "Audit SYSCALL and SOCKADDR · Outbound connection"}, {"slug": "user-end", "name": "Audit USER_END · End of a PAM session"}]
fields: "pid ses addr res msg"
---

A successful opening with a valid PID and session can associate the process with `ses`. The reader keeps that link for outbound connections. `USER_START` adds no separate logon to the CSV.

## What to cross-check

The sample contains only the PAM opening. To check the association, compare the `logon_id` of AUDIT_CONNECT with the PID and session from the opening record.
