---
samples: ["ntfs:i30:deleted:carved"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-i30"
permalink: "/es/artifacts/caarea/windows-i30/"
title: "NTFS · $I30"
description: "En el ejercicio aparecen 4.690 restos de entradas de directorio."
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

En el ejercicio aparecen 4.690 restos de entradas de directorio. Antes de enlazar un nombre con un registro MFT comprueba el directorio, la referencia y la secuencia. El mismo nombre puede sobrevivir en varios bloques.
