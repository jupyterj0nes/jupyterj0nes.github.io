---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-prefetch"
permalink: "/en/artifacts/caarea/windows-prefetch/"
title: "Prefetch"
description: "One executable name can produce several PF files."
system: "Windows"
guide: "windows-prefetch-forensics"
guide_ref: "windows-prefetch"
source_path: "Windows\\Prefetch\\*.pf"
artifacts: ["prefetch"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/prefetch.rs"
external: "https://github.com/libyal/libscca"
reference: "libscca"
image: "/assets/images/social/caarea.png"
---

One executable name can produce several PF files. Keep the filename suffix when rebuilding the sequence. A count of 42 with eight retained timestamps leaves 34 launches without an individual time in that file.
