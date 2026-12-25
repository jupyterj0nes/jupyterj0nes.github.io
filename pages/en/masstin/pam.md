---
layout: "masstin-source"
lang: "en"
ref: "ma-pam"
permalink: "/en/artifacts/masstin/pam/"
title: "pam_unix · Failure during SSH authentication"
description: "The local module can fail before another module accepts a directory account. The sample contains only the PAM failure. Masstin uses it as fallback and writes pam in detail."
system: "Linux"
source_path: "/var/log/auth.log · /var/log/secure · /var/log/messages"
artifacts: ["SSH_FAILED"]
action: "parse-linux"
search_ids: "pam_unix sshd:auth rhost user FAILED_LOGON"
image: "/assets/images/social/masstin.png"
related: [{"slug": "auth", "name": "auth.log · Key accepted by sshd"}, {"slug": "user-auth", "name": "Audit USER_AUTH · PAM result"}]
fields: "pam_unix sshd:auth rhost user"
---

The local module can fail before another module accepts a directory account. The sample contains only the PAM failure. Masstin uses it as fallback and writes pam in `detail`.

## What to cross-check

Look for the final `sshd` outcome. If the same process reports Accepted, avoid classifying the whole login from its first `pam_unix` message. Keep the module sequence in your notes.
