---
layout: "masstin-source"
lang: "en"
ref: "ma-lastlog"
permalink: "/en/artifacts/masstin/lastlog/"
title: "lastlog · Last login for each UID"
description: "Each slot belongs to a UID. The sample comes without the accounts file, so the identity is retained as uid:1001. The slot holds the last recorded login for that account."
system: "Linux"
source_path: "/var/log/lastlog"
artifacts: ["LASTLOG"]
action: "parse-linux"
search_ids: "UID ll_time ll_line ll_host passwd SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "passwd", "name": "passwd · Resolving an account from its UID"}, {"slug": "wtmp", "name": "wtmp · Session and logout history"}]
fields: "UID ll_time ll_line ll_host passwd"
---

Each slot belongs to a `UID`. The sample comes without the accounts file, so the identity is retained as `uid:1001`. The slot holds the last recorded login for that account.

## What to cross-check

Preserve the sparse file layout and locate `passwd` from the same acquisition. Earlier sessions for this `UID` require other sources such as `wtmp` and its rotations.
