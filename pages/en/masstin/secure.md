---
layout: "masstin-source"
lang: "en"
ref: "ma-secure"
permalink: "/en/artifacts/masstin/secure/"
title: "secure · SSH authentication on Red Hat"
description: "In this sample sshd rejected one method for ana. The detail field retains that method. One process may record several attempts before accepting another method or closing the connection."
system: "Linux"
source_path: "/var/log/secure"
artifacts: ["SSH_SUCCESS", "SSH_FAILED", "SSH_PREAUTH", "LOGOUT"]
action: "parse-linux"
search_ids: "sshd Failed invalid-user Accepted PID FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "pam", "name": "pam_unix · Failure during SSH authentication"}, {"slug": "btmp", "name": "btmp · Failed login attempts"}]
fields: "sshd Failed invalid-user Accepted PID"
---

In this sample `sshd` rejected one method for ana. The `detail` field retains that method. One process may record several attempts before accepting another method or closing the connection.

## What to cross-check

Order the messages by `PID` and source. Preserve the date suffix on rotated files during extraction. The reader uses it to date older lines that have month and day but lack a year.
