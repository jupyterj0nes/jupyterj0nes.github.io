---
samples: ["registry:amcache:program"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-amcache-program"
permalink: "/en/artifacts/caarea/windows-amcache-program/"
title: "Amcache · InventoryApplication"
description: "Compare the program ID before associating an application with individual files."
system: "Windows"
guide: "windows-amcache"
guide_ref: "windows-amcache"
source_path: "Amcache.hve · InventoryApplication"
artifacts: ["registry:amcache:program"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/AmcacheParser"
reference: "AmcacheParser"
image: "/assets/images/social/caarea.png"
---

Compare the program ID before associating an application with individual files. Check the publisher and version against Uninstall. An update can leave inventory entries for multiple versions.
