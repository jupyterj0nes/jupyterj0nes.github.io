---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-jumplist-auto"
permalink: "/es/artifacts/caarea/windows-jumplist-auto/"
title: "Jump Lists · AutomaticDestinations"
description: "Conserva el AppID del nombre de fichero."
system: "Windows"
guide: "windows-jump-lists-lnk"
guide_ref: "windows-jump-lists-lnk"
source_path: "Recent\\AutomaticDestinations\\*.automaticDestinations-ms"
artifacts: ["jumplist:automatic"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/windows/jumplists.rs"
external: "https://github.com/EricZimmerman/JLECmd"
reference: "JLECmd"
image: "/assets/images/social/caarea.png"
---

Conserva el AppID del nombre de fichero. La entrada DestList asocia un destino a una aplicación. Compara su último acceso con las fechas del destino incrustadas en el enlace.
