---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-boot-init-override"
permalink: "/en/artifacts/faramir/linux-boot-init-override/"
title: "GRUB init selection"
description: "The defaults file and generated menu may represent different revisions. Separate ordinary entries from recovery options."
system: "Linux"
source_path: "/etc/default/grub · /boot/grub/grub.cfg · init / rdinit"
technique: "linux:boot:init_override"
action: "get-linux-persistence"
artifacts: ["linux:boot:init_override"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L345"
external: "https://docs.kernel.org/admin-guide/kernel-parameters.html"
reference: "Linux · Kernel parameters"
related: [{"name": "SysV init scripts", "slug": "linux-sysv-init-script"}, {"name": "rc.local commands", "slug": "linux-boot-rc-local"}, {"name": "initramfs contents", "slug": "linux-initramfs"}]
image: "/assets/images/social/faramir.png"
---

The defaults file and generated menu may represent different revisions. Separate ordinary entries from recovery options.

## What to check next

Compare the kernel command line recorded during boot with the selected menu entry where available.
