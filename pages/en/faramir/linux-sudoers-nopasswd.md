---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-sudoers-nopasswd"
permalink: "/en/artifacts/faramir/linux-sudoers-nopasswd/"
title: "sudo NOPASSWD rules"
description: "The tag alone loses the user, target and command scope. Recover any aliases referenced by the rule."
system: "Linux"
source_path: "/etc/sudoers · /etc/sudoers.d · NOPASSWD"
technique: "linux:sudoers:nopasswd"
action: "get-linux-persistence"
artifacts: ["linux:sudoers:nopasswd"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/sudoers.rs#L46"
external: "https://manpages.debian.org/bookworm/sudo/sudoers.5.en.html"
reference: "Debian · sudoers.5"
related: [{"name": "sudo Defaults overrides", "slug": "linux-sudoers-defaults-override"}, {"name": "polkit authorization rules", "slug": "linux-polkit-rule-yes"}, {"name": "Additional UID 0 accounts", "slug": "linux-account-uid-zero"}]
image: "/assets/images/social/faramir.png"
---

The tag alone loses the user, target and command scope. Recover any aliases referenced by the rule.

## What to check next

Compare the covered users with automation accounts and look for actual invocations in sudo logs.
