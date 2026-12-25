---
layout: "masstin-source"
lang: "en"
ref: "ma-user-login"
permalink: "/en/artifacts/masstin/user-login/"
title: "Audit USER_LOGIN · Login outcome"
description: "Here ses=5 identifies the audit session and pid=809 identifies the process. The row uses 809 as logon_id. These are separate correlation keys."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_LOGIN"
artifacts: ["SSH_SUCCESS", "SSH_FAILED"]
action: "parse-linux"
search_ids: "msg pid ses acct id auid addr res SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "audit-connect", "name": "Audit SYSCALL and SOCKADDR · Outbound connection"}, {"slug": "user-end", "name": "Audit USER_END · End of a PAM session"}]
fields: "msg pid ses acct id auid addr res"
---

Here `ses=5` identifies the audit session and `pid=809` identifies the process. The row uses 809 as `logon_id`. These are separate correlation keys.

## What to cross-check

When `acct` is missing, inspect `id` and `auid` and the collected `passwd` file. Follow `ses` into connection records and check `sshd` for evidence of the same login.
