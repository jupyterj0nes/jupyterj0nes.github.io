---
layout: "masstin-source"
lang: "en"
ref: "ma-user-auth"
permalink: "/en/artifacts/masstin/user-auth/"
title: "Audit USER_AUTH · PAM result"
description: "The sample contains just a failed PAM authentication. The reader reserves USER_AUTH for files where it found no USER_LOGIN. The result depends on the records retained in that file."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_AUTH"
artifacts: ["SSH_SUCCESS", "SSH_FAILED"]
action: "parse-linux"
search_ids: "op acct pid addr res FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "user-login", "name": "Audit USER_LOGIN · Login outcome"}, {"slug": "pam", "name": "pam_unix · Failure during SSH authentication"}]
fields: "op acct pid addr res"
---

The sample contains just a failed PAM authentication. The reader reserves `USER_AUTH` for files where it found no `USER_LOGIN`. The result depends on the records retained in that file.

## What to cross-check

Compare op with the later outcome. Rejection of one offered key can precede acceptance of another. Check how the connection ended before counting an attempt.
