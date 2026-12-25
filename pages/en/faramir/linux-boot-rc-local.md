---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-boot-rc-local"
permalink: "/en/artifacts/faramir/linux-boot-rc-local/"
title: "rc.local commands"
description: "The reader retains the line number. Recover the surrounding block because a condition or earlier exit may determine which statements are reached."
system: "Linux"
source_path: "/etc/rc.local · /etc/rc.d/rc.local"
technique: "linux:boot:rc_local"
action: "get-linux-persistence"
artifacts: ["linux:boot:rc_local"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/profiles.rs#L151"
external: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/docs/techniques.md#linux"
reference: "Faramir · Linux"
related: [{"name": "SysV init scripts", "slug": "linux-sysv-init-script"}, {"name": "GRUB init selection", "slug": "linux-boot-init-override"}, {"name": "initramfs contents", "slug": "linux-initramfs"}]
image: "/assets/images/social/faramir.png"
---

The reader retains the line number. Recover the surrounding block because a condition or earlier exit may determine which statements are reached.

## What to check next

Check whether that distribution processed the file during boot and review the recorded outcome.
