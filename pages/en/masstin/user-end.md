---
layout: "masstin-source"
lang: "en"
ref: "ma-user-end"
permalink: "/en/artifacts/masstin/user-end/"
title: "Audit USER_END · End of a PAM session"
description: "USER_END describes the end of a session. In the sample res=success means the closing operation completed. Masstin maps it to LOGOUT in the LOGOFF category."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_END"
artifacts: ["LOGOUT"]
action: "parse-linux"
search_ids: "ses pid addr acct res LOGOFF"
image: "/assets/images/social/masstin.png"
related: [{"slug": "user-login", "name": "Audit USER_LOGIN · Login outcome"}, {"slug": "wtmp", "name": "wtmp · Session and logout history"}]
fields: "ses pid addr acct res"
---

`USER_END` describes the end of a session. In the sample `res`=success means the closing operation completed. Masstin maps it to `LOGOUT` in the `LOGOFF` category.

## What to cross-check

Recover `USER_LOGIN` for the same audit session on that host. Rotation may put the end in one file and the start in another.
