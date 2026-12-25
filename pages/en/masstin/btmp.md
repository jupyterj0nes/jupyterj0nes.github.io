---
layout: "masstin-source"
lang: "en"
ref: "ma-btmp"
permalink: "/en/artifacts/masstin/btmp/"
title: "btmp · Failed login attempts"
description: "The same binary structure used in wtmp takes a different meaning in btmp. The reader classifies the row as FAILED_LOGIN. The name is the value supplied during the attempt."
system: "Linux"
source_path: "/var/log/btmp"
artifacts: ["FAILED_LOGIN"]
action: "parse-linux"
search_ids: "LOGIN_PROCESS USER_PROCESS ut_host ut_user ut_line FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "secure", "name": "secure · SSH authentication on Red Hat"}, {"slug": "messages", "name": "messages · Unknown SSH user"}]
fields: "LOGIN_PROCESS USER_PROCESS ut_host ut_user ut_line"
---

The same binary structure used in `wtmp` takes a different meaning in btmp. The reader classifies the row as `FAILED_LOGIN`. The name is the value supplied during the attempt.

## What to cross-check

Match username, time and address against secure. A name in btmp can refer to an account that never existed. Avoid automatically adding the `sshd` line and the binary record as two attempts.
