---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-logrotate-script"
permalink: "/en/artifacts/faramir/linux-logrotate-script/"
title: "logrotate scripts"
description: "Script timing depends on the surrounding rotation block. Separate opening, closing and per-rotation actions."
system: "Linux"
source_path: "/etc/logrotate.conf · /etc/logrotate.d/"
technique: "linux:logrotate:script"
action: "get-linux-persistence"
artifacts: ["linux:logrotate:script"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/rest.rs#L122"
external: "https://manpages.debian.org/bookworm/logrotate/logrotate.8.en.html"
reference: "Debian · logrotate.8"
related: [{"name": "APT package hooks", "slug": "linux-apt-package-hook"}, {"name": "DNF and Yum plug-ins", "slug": "linux-pkg-plugin"}]
image: "/assets/images/social/faramir.png"
---

Script timing depends on the surrounding rotation block. Separate opening, closing and per-rotation actions.

## What to check next

Compare logrotate state with rotated filenames and dates. Keep shared directives from the enclosing block.
