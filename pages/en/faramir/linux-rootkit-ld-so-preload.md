---
layout: "faramir-source"
lang: "en"
ref: "fa-linux-rootkit-ld-so-preload"
permalink: "/en/artifacts/faramir/linux-rootkit-ld-so-preload/"
title: "System-wide library preload"
description: "Preserve each library and resolve links inside the image. An enterprise agent can account for a system-wide preload."
system: "Linux"
source_path: "/etc/ld.so.preload"
technique: "linux:rootkit:ld_so_preload"
action: "get-linux-persistence"
artifacts: ["linux:rootkit:ld_so_preload"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/parsers/linux/ld_preload.rs#L55"
external: "https://man7.org/linux/man-pages/man8/ld.so.8.html"
reference: "ld.so(8)"
related: [{"name": "Dynamic linker search paths", "slug": "linux-ld-library-path"}]
image: "/assets/images/social/faramir.png"
---

Preserve each library and resolve links inside the image. An enterprise agent can account for a system-wide preload.

## What to check next

Check package ownership and look for the library in captured memory maps. The CSV label alone cannot establish intent.
