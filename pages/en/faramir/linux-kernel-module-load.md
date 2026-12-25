---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-kernel-module-load"
permalink: "/en/artifacts/faramir/linux-kernel-module-load/"
title: "Kernel module lists"
description: "The configuration preserves a module name. An image may hold versions for several installed kernels."
system: "Linux"
source_path: "/etc/modules · /etc/modules-load.d/ · /usr/lib/modules-load.d/"
technique: "linux:kernel:module_load"
action: "get-linux-persistence"
artifacts: ["linux:kernel:module_load"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/modules.rs#L70"
external: "https://www.freedesktop.org/software/systemd/man/latest/modules-load.d.html"
reference: "modules-load.d"
related: [{"name": "modprobe install directives", "slug": "linux-modprobe-install-command"}, {"name": "Kernel helper settings", "slug": "linux-sysctl-kernel-helper"}]
image: "/assets/images/social/faramir.png"
---

The configuration preserves a module name. An image may hold versions for several installed kernels.

## What to check next

Identify the kernel for the relevant boot and compare its messages with the live module inventory.
