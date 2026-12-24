---
samples: ["registry:pca_store"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-pca-store"
permalink: "/es/artifacts/caarea/windows-pca-store/"
title: "Compatibility Assistant · Store"
description: "El perfil indica dónde buscar más actividad."
system: "Windows"
guide: "windows-pca-launch-dictionary"
guide_ref: "windows-pca-launch-dictionary"
source_path: "NTUSER.DAT · AppCompatFlags\\Compatibility Assistant\\Store"
artifacts: ["registry:pca_store"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

El perfil indica dónde buscar más actividad. Si aparecen muchas rutas con la misma hora, revisa la última escritura de la clave y contrasta cada ruta con los ficheros PCA del sistema.
