---
samples: ["ntfs:mft:created", "ntfs:mft:created:carved", "ntfs:mft:modified"]
layout: "caarea-source"
lang: "en"
ref: "ca-windows-mft"
permalink: "/en/artifacts/caarea/windows-mft/"
title: "NTFS · $MFT"
description: "A small script may retain resident content."
system: "Windows"
guide: "windows-mft-usnjrnl-executables"
guide_ref: "windows-mft-usnjrnl-executables"
source_path: "$MFT · $STANDARD_INFORMATION / $FILE_NAME"
artifacts: ["ntfs:mft:*"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/ntfs/mft.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/fileio/master-file-table"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

A small script may retain resident content. Record the entry number and sequence before recovering the text. A creation timestamp alone leaves execution unresolved.
