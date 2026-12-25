---
layout: "masstin-source"
lang: "en"
ref: "ma-dpkg"
permalink: "/en/artifacts/masstin/dpkg/"
title: "dpkg.log · Dating auth.log across New Year"
description: "Which year does a January 2 login belong to when auth.log only gives the month and day? A dated record in dpkg.log can help."
system: "Linux"
source_path: "/var/log/dpkg.log · /var/log/dpkg.log.1"
artifacts: ["RFC3164"]
action: "parse-linux"
search_ids: "dpkg.log auth.log logrotate timestamp mtime SSH_SUCCESS"
image: "/assets/images/social/masstin.png"
related: [{"slug": "auth", "name": "auth.log · Key accepted by sshd"}, {"slug": "timezone", "name": "Host time zone and syslog timestamps"}]
fields: "dpkg.log auth.log mtime wtmp RFC3164"
---

LN01’s `auth.log` contains one login on December 31 and another on January 2. A copy operation replaced its original modification time. A line in `dpkg.log` in the same directory still has a four-digit year.

~~~text
2023-12-20 04:32:20 startup archives unpack
~~~

Masstin first looks for a rotation date in the filename. This file has none and its last write is more than 366 days after the latest dated system record. In that case the reader uses the record date plus 31 days as an upper bound. January 2 falls in 2024 and the December login belongs to 2023.

## What to cross-check

Look for later records in `wtmp` or `dpkg.log.1`. The year is an estimate. A machine can go months without a package change. The dpkg entry helps date the two SSH logins and produces no session of its own.

Keep both sample files together. The command points to `auth.log` and the reader looks for `dpkg.log` in the same directory.
