---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-runmru"
permalink: "/en/artifacts/caarea/windows-runmru/"
title: "RunMRU"
description: "Read MRUList to establish the order of Run dialog entries."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\RunMRU"
artifacts: ["registry:runmru"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Read MRUList to establish the order of Run dialog entries. LastWrite dates the key as a whole. Search 4688 for the text to identify the process Windows actually created.
