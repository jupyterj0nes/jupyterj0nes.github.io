---
layout: "masstin-source"
lang: "en"
ref: "ma-user-acct"
permalink: "/en/artifacts/masstin/user-acct/"
title: "Audit USER_ACCT · Account check"
description: "Account management may check whether access is permitted. Masstin recognises this record family but avoids turning that check into another login row. The isolated sample leaves the table empty."
system: "Linux"
source_path: "/var/log/audit/audit.log · USER_ACCT"
artifacts: ["USER_ACCT"]
action: "parse-linux"
search_ids: "op acct addr res ses"
image: "/assets/images/social/masstin.png"
related: [{"slug": "user-auth", "name": "Audit USER_AUTH · PAM result"}, {"slug": "user-login", "name": "Audit USER_LOGIN · Login outcome"}]
fields: "op acct addr res ses"
---

Account management may check whether access is permitted. Masstin recognises this record family but avoids turning that check into another login row. The isolated sample leaves the table empty.

## What to cross-check

Look for `USER_AUTH` and `USER_LOGIN` from the same process. If an account check denies access after successful authentication, keep both stages in the working timeline.
