---
layout: "masstin-source"
lang: "en"
ref: "ma-auth"
permalink: "/en/artifacts/masstin/auth/"
title: "auth.log · Key accepted by sshd"
description: "Process 521 on LN01 accepted a key for ana. The record preserves the address seen by the server. If sshd logged a resolved name, masstin uses src_computer rather than inventing an IP."
system: "Linux"
source_path: "/var/log/auth.log"
artifacts: ["SSH_SUCCESS", "SSH_FAILED", "SSH_PREAUTH", "LOGOUT"]
action: "parse-linux"
search_ids: "sshd Accepted publickey PID port SUCCESSFUL_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "wtmp", "name": "wtmp · Session and logout history"}, {"slug": "journal", "name": "journald · SSH messages in the binary journal"}]
fields: "sshd Accepted publickey PID port"
---

Process 521 on LN01 accepted a key for ana. The record preserves the address seen by the server. If `sshd` logged a resolved name, masstin uses `src_computer` rather than inventing an IP.

## What to cross-check

Look for the closing message for this `PID` across rotations. If user and time also appear in `wtmp`, retain both observations of one access. The `publickey` method alone cannot identify the particular key.
