---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-lnk"
permalink: "/es/artifacts/caarea/windows-lnk/"
title: "Shell Link · LNK"
description: "Compara la ruta del objetivo con el número de serie del volumen."
system: "Windows"
guide: "windows-jump-lists-lnk"
guide_ref: "windows-jump-lists-lnk"
source_path: "AppData\\Roaming\\Microsoft\\Windows\\Recent\\*.lnk"
artifacts: ["lnk"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/jumplists.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/shell/links"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Compara la ruta del objetivo con el número de serie del volumen. Las fechas incrustadas pueden pertenecer al objetivo cuando se creó el acceso directo. Distingue esas fechas de las de la propia entrada LNK.
