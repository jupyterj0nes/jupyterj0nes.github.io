---
samples: ["ntfs:mft:created", "ntfs:mft:created:carved", "ntfs:mft:modified"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-mft"
permalink: "/es/artifacts/caarea/windows-mft/"
title: "NTFS · $MFT"
description: "Un script pequeño puede conservar su contenido residente."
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

Un script pequeño puede conservar su contenido residente. Documenta el número de registro y la secuencia antes de recuperar el texto. Una fecha de creación por sí sola deja abierta la cuestión de si se ejecutó.
