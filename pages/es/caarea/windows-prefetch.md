---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-prefetch"
permalink: "/es/artifacts/caarea/windows-prefetch/"
title: "Prefetch"
description: "Un mismo nombre puede dar varios PF."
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

Un mismo nombre puede dar varios PF. Mantén el sufijo del fichero al reconstruir la serie y contrasta sus horas internas con el contador. Un contador de 42 con ocho horas conservadas deja 34 arranques sin fecha individual en ese PF.
