---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-recentdocs"
permalink: "/es/artifacts/caarea/windows-recentdocs/"
title: "RecentDocs"
description: "Consulta también la subclave de la extensión."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\RecentDocs"
artifacts: ["registry:recentdocs"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Consulta también la subclave de la extensión. Dos documentos con el mismo nombre pueden pertenecer a carpetas distintas. Intenta resolver la ruta con un LNK del mismo perfil antes de atribuir la apertura.
