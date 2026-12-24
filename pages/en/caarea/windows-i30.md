---
samples: ["ntfs:i30:deleted:carved"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-i30"
permalink: "/en/artifacts/caarea/windows-i30/"
title: "NTFS · $I30"
description: "The exercise yielded 4,690 remnants of directory entries."
system: "Windows"
guide: "windows-mft-usnjrnl-executables"
guide_ref: "windows-mft-usnjrnl-executables"
source_path: "$INDEX_ALLOCATION · INDX"
artifacts: ["ntfs:i30:deleted:carved"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/carve/ntfs.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/fileio/master-file-table"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

The exercise yielded 4,690 remnants of directory entries. Check the directory, reference and sequence before linking a name to an MFT record. A name can survive in several blocks.
