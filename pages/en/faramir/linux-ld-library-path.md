---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-ld-library-path"
permalink: "/en/artifacts/faramir/linux-ld-library-path/"
title: "Dynamic linker search paths"
description: "The finding identifies a search directory. A third-party package can contribute one extra path and dozens of libraries."
system: "Linux"
source_path: "/etc/ld.so.conf · /etc/ld.so.conf.d/"
technique: "linux:ld:library_path"
action: "get-linux-persistence"
artifacts: ["linux:ld:library_path"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/extra.rs#L314"
external: "https://man7.org/linux/man-pages/man8/ld.so.8.html"
reference: "ld.so(8)"
related: [{"name": "System-wide library preload", "slug": "linux-rootkit-ld-so-preload"}]
image: "/assets/images/social/faramir.png"
---

The finding identifies a search directory. A third-party package can contribute one extra path and dozens of libraries.

## What to check next

Identify the file supplying the path and compare the linker cache with modules observed in the process.
