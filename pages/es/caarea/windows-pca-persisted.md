---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-pca-persisted"
permalink: "/es/artifacts/caarea/windows-pca-persisted/"
title: "Compatibility Assistant · Persisted"
description: "Distingue esta rama del almacén Store."
system: "Windows"
guide: "windows-pca-launch-dictionary"
guide_ref: "windows-pca-launch-dictionary"
source_path: "NTUSER.DAT · AppCompatFlags\\Compatibility Assistant\\Persisted"
artifacts: ["registry:pca_persisted"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Distingue esta rama del almacén Store. Busca si la ruta sigue presente y si existe un evento de compatibilidad para el mismo programa. Conserva el ámbito de usuario en el informe.
