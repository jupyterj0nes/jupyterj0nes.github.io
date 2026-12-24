---
samples: ["registry:amcache:file"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-amcache"
permalink: "/en/artifacts/caarea/windows-amcache/"
title: "Amcache.hve"
description: "Start with the path and file identifier."
system: "Windows"
guide: "windows-amcache"
guide_ref: "windows-amcache"
source_path: "Windows\\AppCompat\\Programs\\Amcache.hve"
artifacts: ["registry:amcache:file"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/AmcacheParser"
reference: "AmcacheParser"
image: "/assets/images/social/caarea.png"
---

Start with the path and file identifier. For large binaries check how many bytes the hash covers before comparing it with the recovered image. Keep file inventory and program inventory entries separate.
