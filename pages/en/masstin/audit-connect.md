---
layout: "masstin-source"
lang: "en"
ref: "ma-audit-connect"
permalink: "/en/artifacts/masstin/audit-connect/"
title: "Audit SYSCALL and SOCKADDR · Outbound connection"
description: "The sample links the syscall and address by second and serial number. Session 5 leads back to PID 809 from the login. Direction changes and LN01 becomes the source."
system: "Linux"
source_path: "/var/log/audit/audit.log · SYSCALL + SOCKADDR"
artifacts: ["AUDIT_CONNECT"]
action: "parse-linux"
search_ids: "msg syscall success exit ses auid comm saddr CONNECT"
image: "/assets/images/social/masstin.png"
related: [{"slug": "user-login", "name": "Audit USER_LOGIN · Login outcome"}, {"slug": "auth", "name": "auth.log · Key accepted by sshd"}]
fields: "msg syscall success exit ses auid comm saddr"
---

The sample links the `syscall` and address by second and serial number. Session 5 leads back to PID 809 from the login. Direction changes and LN01 becomes the source.

## What to cross-check

Check `exit`. The reader also accepts an in-progress connection. Confirming a logon on 192.0.2.40 requires the service’s own evidence from that host.
