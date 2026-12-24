---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-recentdocs"
permalink: "/en/artifacts/caarea/windows-recentdocs/"
title: "RecentDocs"
description: "Check the extension subkey too."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\RecentDocs"
artifacts: ["registry:recentdocs"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Check the extension subkey too. Two documents can share a filename while living in different directories. Try to recover the path from a shortcut in the same profile before attributing an open.
