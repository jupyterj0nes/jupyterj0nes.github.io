---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-sysctl-kernel-helper"
permalink: "/en/artifacts/faramir/linux-sysctl-kernel-helper/"
title: "Kernel helper settings"
description: "Distinguish module loading from device hotplug settings. Both can appear under one label."
system: "Linux"
source_path: "/etc/sysctl.conf · /etc/sysctl.d · kernel.modprobe / kernel.hotplug"
technique: "linux:sysctl:kernel_helper"
action: "get-linux-persistence"
artifacts: ["linux:sysctl:kernel_helper"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L350"
external: "https://docs.kernel.org/admin-guide/sysctl/kernel.html"
reference: "Linux · Kernel sysctl"
related: [{"name": "Kernel module lists", "slug": "linux-kernel-module-load"}, {"name": "modprobe install directives", "slug": "linux-modprobe-install-command"}, {"name": "Core dump handling", "slug": "linux-sysctl-core-pattern"}]
image: "/assets/images/social/faramir.png"
---

Distinguish module loading from device hotplug settings. Both can appear under one label.

## What to check next

Compare the persistent file with values captured at runtime and the kernel version. Document which sources were available.
