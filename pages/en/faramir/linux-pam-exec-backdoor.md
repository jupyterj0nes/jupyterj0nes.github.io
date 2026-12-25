---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-pam-exec-backdoor"
permalink: "/en/artifacts/faramir/linux-pam-exec-backdoor/"
title: "pam_exec references"
description: "The PAM service name and stack phase give the line context. A corporate auditing action can explain it."
system: "Linux"
source_path: "/etc/pam.d/ · pam_exec.so"
technique: "linux:pam:exec_backdoor"
action: "get-linux-persistence"
artifacts: ["linux:pam:exec_backdoor"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/pam.rs#L86"
external: "https://manpages.debian.org/bookworm/libpam-modules/pam_exec.8.en.html"
reference: "Debian · pam_exec.8"
related: [{"name": "pam_permit stack position", "slug": "linux-pam-permit-bypass"}, {"name": "PAM module paths", "slug": "linux-pam-custom-module-path"}]
image: "/assets/images/social/faramir.png"
---

The PAM service name and stack phase give the line context. A corporate auditing action can explain it.

## What to check next

Verify the referenced file, its supplier and logs for that phase. Treat the reader label as a review cue.
