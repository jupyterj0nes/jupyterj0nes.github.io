---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-sysctl-core-pattern"
permalink: "/en/artifacts/faramir/linux-sysctl-core-pattern/"
title: "Core dump handling"
description: "The row identifies a program configured to handle core dumps. Distribution crash collectors can explain the reference."
system: "Linux"
source_path: "/etc/sysctl.conf · /etc/sysctl.d · kernel.core_pattern"
technique: "linux:sysctl:core_pattern"
action: "get-linux-persistence"
artifacts: ["linux:sysctl:core_pattern"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L347"
external: "https://man7.org/linux/man-pages/man5/core.5.html"
reference: "core(5)"
related: [{"name": "Kernel helper settings", "slug": "linux-sysctl-kernel-helper"}]
image: "/assets/images/social/faramir.png"
---

The row identifies a program configured to handle core dumps. Distribution crash collectors can explain the reference.

## What to check next

Identify the installed handler and correlate possible use with recorded process crashes during that boot.
