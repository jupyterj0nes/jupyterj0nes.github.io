---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-modprobe-install-command"
permalink: "/en/artifacts/faramir/linux-modprobe-install-command/"
title: "modprobe install directives"
description: "An install directive can be part of a hardening policy intended to prevent particular modules from loading. Read the entire line."
system: "Linux"
source_path: "/etc/modprobe.d/ · install"
technique: "linux:modprobe:install_command"
action: "get-linux-persistence"
artifacts: ["linux:modprobe:install_command"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/modules.rs#L52"
external: "https://manpages.debian.org/bookworm/kmod/modprobe.d.5.en.html"
reference: "Debian · modprobe.d.5"
related: [{"name": "Kernel module lists", "slug": "linux-kernel-module-load"}, {"name": "Kernel helper settings", "slug": "linux-sysctl-kernel-helper"}]
image: "/assets/images/social/faramir.png"
---

An install directive can be part of a hardening policy intended to prevent particular modules from loading. Read the entire line.

## What to check next

Compare it with the host’s hardening profile and kernel module records.
