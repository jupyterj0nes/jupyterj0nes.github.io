---
samples: ["registry:pca_store"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-pca-store"
permalink: "/en/artifacts/caarea/windows-pca-store/"
title: "Compatibility Assistant · Store"
description: "The profile tells you where to look for related activity."
system: "Windows"
guide: "windows-pca-launch-dictionary"
guide_ref: "windows-pca-launch-dictionary"
source_path: "NTUSER.DAT · AppCompatFlags\\Compatibility Assistant\\Store"
artifacts: ["registry:pca_store"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

The profile tells you where to look for related activity. If many paths have one timestamp, inspect key LastWrite and check each path against the system PCA files.
