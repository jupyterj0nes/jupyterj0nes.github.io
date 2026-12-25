---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-apt-package-hook"
permalink: "/en/artifacts/faramir/linux-apt-package-hook/"
title: "APT package hooks"
description: "A single update can involve multiple helper actions. Preserve the operation phase named in the configuration fragment."
system: "Linux"
source_path: "/etc/apt/apt.conf · /etc/apt/apt.conf.d/"
technique: "linux:apt:package_hook"
action: "get-linux-persistence"
artifacts: ["linux:apt:package_hook"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/package_manager.rs#L55"
external: "https://manpages.debian.org/bookworm/apt/apt.conf.5.en.html"
reference: "Debian · apt.conf.5"
related: [{"name": "logrotate scripts", "slug": "linux-logrotate-script"}, {"name": "DNF and Yum plug-ins", "slug": "linux-pkg-plugin"}]
image: "/assets/images/social/faramir.png"
---

A single update can involve multiple helper actions. Preserve the operation phase named in the configuration fragment.

## What to check next

Compare APT and dpkg history with unattended updates and the version of the package owning the fragment.
