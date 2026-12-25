---
layout: "masstin-source"
lang: "en"
ref: "ma-passwd"
permalink: "/en/artifacts/masstin/passwd/"
title: "passwd · Resolving an account from its UID"
description: "Masstin reads local names and UIDs to interpret lastlog and audit. When no mapping is available, the account column can contain a value such as uid:1001."
system: "Linux"
source_path: "/etc/passwd"
artifacts: ["UID"]
action: "parse-linux"
search_ids: "UID passwd acct auid lastlog"
image: "/assets/images/social/masstin.png"
related: [{"slug": "lastlog", "name": "lastlog · Last login for each UID"}, {"slug": "user-login", "name": "Audit USER_LOGIN · Login outcome"}]
fields: "UID passwd acct auid lastlog"
---

Masstin reads local names and UIDs to interpret `lastlog` and audit. When no mapping is available, the account column can contain a value such as `uid:1001`.

## What to cross-check

Use the file from the host and period under investigation. A deleted account, reused `UID` or external directory may invalidate a mapping taken from the current system.

## Example with fictional data

The April copy contains `ana:x:1001:1001::/home/ana:/bin/bash`. The June copy assigns 1001 to luis. For an April lastlog entry, keep the UID and the copy that supports the link to ana. Record the date of the account change separately if you can establish it.
