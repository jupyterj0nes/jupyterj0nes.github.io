---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-pam-custom-module-path"
permalink: "/en/artifacts/faramir/linux-pam-custom-module-path/"
title: "PAM module paths"
description: "A path outside the usual directory may belong to a commercial authentication agent. Identify architecture and package ownership."
system: "Linux"
source_path: "/etc/pam.d/ · /lib/security · /usr/lib/security"
technique: "linux:pam:custom_module_path"
action: "get-linux-persistence"
artifacts: ["linux:pam:custom_module_path"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/pam.rs#L121"
external: "https://man7.org/linux/man-pages/man5/pam.d.5.html"
reference: "pam.d(5)"
related: [{"name": "pam_exec references", "slug": "linux-pam-exec-backdoor"}, {"name": "pam_permit stack position", "slug": "linux-pam-permit-bypass"}]
image: "/assets/images/social/faramir.png"
---

A path outside the usual directory may belong to a commercial authentication agent. Identify architecture and package ownership.

## What to check next

Compare the hash against the vendor distribution and identify the services including that stack.
