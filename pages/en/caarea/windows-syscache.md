---
samples: []
layout: "caarea-source"
lang: "en"
ref: "ca-windows-syscache"
permalink: "/en/artifacts/caarea/windows-syscache/"
title: "Syscache.hve"
description: "On a Windows 7 image with sparse logs, the NTFS reference can connect a hash to a path."
system: "Windows"
guide: "windows-amcache"
guide_ref: "windows-amcache"
source_path: "System Volume Information\\Syscache.hve"
artifacts: ["registry:syscache"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/syscache.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/fileio/master-file-table"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

On a Windows 7 image with sparse logs, the NTFS reference can connect a hash to a path. Resolve both record and sequence against that volume’s MFT. The key timestamp dates the inventory update.
