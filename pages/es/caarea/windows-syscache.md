---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-syscache"
permalink: "/es/artifacts/caarea/windows-syscache/"
title: "Syscache.hve"
description: "En un Windows 7 con pocos logs, la referencia NTFS puede devolverle una ruta al hash."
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

En un Windows 7 con pocos logs, la referencia NTFS puede devolverle una ruta al hash. Resuelve registro y secuencia en la MFT de ese volumen. La última escritura de la clave fecha el inventario.
