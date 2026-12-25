---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-sudoers-defaults-override"
permalink: "/en/artifacts/faramir/linux-sudoers-defaults-override/"
title: "sudo Defaults overrides"
description: "An exception can apply to a user, host or command. Include order matters when reconstructing the result."
system: "Linux"
source_path: "/etc/sudoers · /etc/sudoers.d · Defaults"
technique: "linux:sudoers:defaults_override"
action: "get-linux-persistence"
artifacts: ["linux:sudoers:defaults_override"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/sudoers.rs#L60"
external: "https://manpages.debian.org/bookworm/sudo/sudoers.5.en.html"
reference: "Debian · sudoers.5"
related: [{"name": "sudo NOPASSWD rules", "slug": "linux-sudoers-nopasswd"}, {"name": "polkit authorization rules", "slug": "linux-polkit-rule-yes"}, {"name": "Additional UID 0 accounts", "slug": "linux-account-uid-zero"}]
image: "/assets/images/social/faramir.png"
---

An exception can apply to a user, host or command. Include order matters when reconstructing the result.

## What to check next

Preserve included files and compare them with the policy in force on the date under review.
