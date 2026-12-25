---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-sysv-init-script"
permalink: "/en/artifacts/faramir/linux-sysv-init-script/"
title: "SysV init scripts"
description: "The script and runlevel links provide complementary evidence. Multiple links can point to the same file."
system: "Linux"
source_path: "/etc/init.d/ · /etc/rc.d/init.d/ · /etc/rc*.d/"
technique: "linux:sysv:init_script"
action: "get-linux-persistence"
artifacts: ["linux:sysv:init_script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L176"
external: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/docs/techniques.md#linux"
reference: "Faramir · Linux"
related: [{"name": "rc.local commands", "slug": "linux-boot-rc-local"}, {"name": "GRUB init selection", "slug": "linux-boot-init-override"}, {"name": "initramfs contents", "slug": "linux-initramfs"}]
image: "/assets/images/social/faramir.png"
---

The script and runlevel links provide complementary evidence. Multiple links can point to the same file.

## What to check next

Reconstruct the boot target or runlevel and check whether a compatibility layer handled the service.
