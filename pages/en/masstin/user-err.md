---
layout: "masstin-source"
lang: "en"
ref: "ma-user-err"
permalink: "/en/artifacts/masstin/user-err/"
title: "Audit USER_ERR · User-space error"
description: "This event reports a user-space error. For the sample line with a remote address and a PAM operation, the fallback reader produces SSH_FAILED. Other USER_ERR messages can fall outside this path."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_ERR"
artifacts: ["SSH_SUCCESS", "SSH_FAILED"]
action: "parse-linux"
search_ids: "op addr acct res pid FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "user-auth", "name": "Audit USER_AUTH · PAM result"}, {"slug": "user-login", "name": "Audit USER_LOGIN · Login outcome"}]
fields: "op addr acct res pid"
---

This event reports a user-space error. For the sample line with a remote address and a PAM operation, the fallback reader produces `SSH_FAILED`. Other USER_ERR messages can fall outside this path.

## What to cross-check

Retain op, the executable and `res` from the source. Check the same file for `USER_LOGIN` before interpreting any difference between raw and CSV counts.
