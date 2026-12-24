---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-pca-persisted"
permalink: "/en/artifacts/caarea/windows-pca-persisted/"
title: "Compatibility Assistant · Persisted"
description: "Keep this branch separate from Store."
system: "Windows"
guide: "windows-pca-launch-dictionary"
guide_ref: "windows-pca-launch-dictionary"
source_path: "NTUSER.DAT · AppCompatFlags\\Compatibility Assistant\\Persisted"
artifacts: ["registry:pca_persisted"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Keep this branch separate from Store. Check whether the file still exists and look for a compatibility event for the same program. Preserve the user scope in the report.
