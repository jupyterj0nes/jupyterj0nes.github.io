---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-polkit-rule-yes"
permalink: "/en/artifacts/faramir/linux-polkit-rule-yes/"
title: "polkit authorization rules"
description: "A positive decision may be limited to one action and group. Preserve the full conditions and rule order."
system: "Linux"
source_path: "/etc/polkit-1/rules.d/ · /usr/share/polkit-1/rules.d/ · *.pkla"
technique: "linux:polkit:rule_yes"
action: "get-linux-persistence"
artifacts: ["linux:polkit:rule_yes"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L143"
external: "https://manpages.debian.org/bookworm/polkitd/polkit.8.en.html"
reference: "Debian · polkit.8"
related: [{"name": "sudo NOPASSWD rules", "slug": "linux-sudoers-nopasswd"}, {"name": "sudo Defaults overrides", "slug": "linux-sudoers-defaults-override"}, {"name": "Additional UID 0 accounts", "slug": "linux-account-uid-zero"}]
image: "/assets/images/social/faramir.png"
---

A positive decision may be limited to one action and group. Preserve the full conditions and rule order.

## What to check next

Check session type and group membership at the relevant time. A rule alone cannot identify a completed operation.
