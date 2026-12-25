---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-pam-permit-bypass"
permalink: "/en/artifacts/faramir/linux-pam-permit-bypass/"
title: "pam_permit stack position"
description: "Position and the control field change the meaning of this module. Faramir distinguishes some standard end-of-stack uses."
system: "Linux"
source_path: "/etc/pam.d/ · pam_permit.so"
technique: "linux:pam:permit_bypass"
action: "get-linux-persistence"
artifacts: ["linux:pam:permit_bypass"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/pam.rs#L103"
external: "https://manpages.debian.org/bookworm/libpam-modules/pam_permit.8.en.html"
reference: "Debian · pam_permit.8"
related: [{"name": "pam_exec references", "slug": "linux-pam-exec-backdoor"}, {"name": "PAM module paths", "slug": "linux-pam-custom-module-path"}]
image: "/assets/images/social/faramir.png"
---

Position and the control field change the meaning of this module. Faramir distinguishes some standard end-of-stack uses.

## What to check next

Expand included files and check authentication outcomes for the service before drawing conclusions.
