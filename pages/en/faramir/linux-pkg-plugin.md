---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-pkg-plugin"
permalink: "/en/artifacts/faramir/linux-pkg-plugin/"
title: "DNF and Yum plug-ins"
description: "Distinguish plug-in code from configuration. A migration can leave files from the previous package manager."
system: "Linux"
source_path: "/etc/dnf/plugins/ · /etc/yum/pluginconf.d/ · dnf-plugins / yum-plugins"
technique: "linux:pkg:plugin"
action: "get-linux-persistence"
artifacts: ["linux:pkg:plugin"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L190"
external: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/docs/techniques.md#linux"
reference: "Faramir · Linux"
related: [{"name": "logrotate scripts", "slug": "linux-logrotate-script"}, {"name": "APT package hooks", "slug": "linux-apt-package-hook"}]
image: "/assets/images/social/faramir.png"
---

Distinguish plug-in code from configuration. A migration can leave files from the previous package manager.

## What to check next

Identify the active package manager version and check transaction history and RPM ownership.
