---
layout: "masstin-source"
lang: "en"
ref: "ma-wtmp"
permalink: "/en/artifacts/masstin/wtmp/"
title: "wtmp · Session and logout history"
description: "The sample USER_PROCESS record holds the user, terminal, time and origin. A later DEAD_PROCESS may supply the end without repeating all those values. Masstin associates records for the terminal."
system: "Linux"
source_path: "/var/log/wtmp"
artifacts: ["LOGIN", "LOGOUT"]
action: "parse-linux"
search_ids: "ut_type ut_pid ut_line ut_user ut_host ut_tv SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "utmp", "name": "utmp · Sessions at acquisition time"}, {"slug": "auth", "name": "auth.log · Key accepted by sshd"}]
fields: "ut_type ut_pid ut_line ut_user ut_host ut_tv"
---

The sample USER_PROCESS record holds the user, terminal, time and origin. A later DEAD_PROCESS may supply the end without repeating all those values. Masstin associates records for the terminal.

## What to cross-check

Check reboots and rotations before measuring duration. The reader supports 384-byte and 400-byte structures. If offsets drift further with each row, check the selected record size.
