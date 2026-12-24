---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-runmru"
permalink: "/es/artifacts/caarea/windows-runmru/"
title: "RunMRU"
description: "Lee MRUList para conocer el orden de las entradas del diálogo Ejecutar."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\RunMRU"
artifacts: ["registry:runmru"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Lee MRUList para conocer el orden de las entradas del diálogo Ejecutar. La fecha de escritura corresponde a la clave en conjunto. Busca el texto en 4688 para comprobar qué programa terminó creando Windows.
