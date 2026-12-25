---
layout: "masstin-source"
lang: "en"
ref: "ma-utmp"
permalink: "/en/artifacts/masstin/utmp/"
title: "utmp · Sessions at acquisition time"
description: "The file records terminal state at a point in time. The LOGIN timestamp describes the recorded login. It differs from the time at which the file was copied."
system: "Linux"
source_path: "/run/utmp · /var/run/utmp"
artifacts: ["LOGIN", "LOGOUT"]
action: "parse-linux"
search_ids: "ut_type ut_pid ut_line ut_host ut_tv SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "wtmp", "name": "wtmp · Session and logout history"}, {"slug": "lastlog", "name": "lastlog · Last login for each UID"}]
fields: "ut_type ut_pid ut_line ut_host ut_tv"
---

The file records terminal state at a point in time. The `LOGIN` timestamp describes the recorded login. It differs from the time at which the file was copied.

## What to cross-check

Record when /run was collected and check for the PID and terminal in `wtmp`. A powered-off disk image may lack the volatile contents of /run.
