---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-account-uid-zero"
permalink: "/en/artifacts/faramir/linux-account-uid-zero/"
title: "Additional UID 0 accounts"
description: "Faramir flags names other than root sharing its numeric identifier. A record retaining only UID 0 can be ambiguous."
system: "Linux"
source_path: "/etc/passwd · UID 0"
technique: "linux:account:uid_zero"
action: "get-linux-persistence"
artifacts: ["linux:account:uid_zero"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L273"
external: "https://man7.org/linux/man-pages/man5/passwd.5.html"
reference: "passwd(5)"
related: [{"name": "sudo NOPASSWD rules", "slug": "linux-sudoers-nopasswd"}, {"name": "sudo Defaults overrides", "slug": "linux-sudoers-defaults-override"}, {"name": "polkit authorization rules", "slug": "linux-polkit-rule-yes"}]
image: "/assets/images/social/faramir.png"
---

Faramir flags names other than root sharing its numeric identifier. A record retaining only UID 0 can be ambiguous.

## What to check next

Compare the login name with authentication records and the original audit login identifier where available.
