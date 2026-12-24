---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-dam"
permalink: "/es/artifacts/caarea/windows-dam/"
title: "DAM"
description: "Comprueba la rama DAM del conjunto de control activo y las variantes sin State en sistemas antiguos."
system: "Windows"
guide: "windows-bam-dam"
guide_ref: "windows-bam-dam"
source_path: "SYSTEM · Services\\dam\\State\\UserSettings\\{SID}"
artifacts: ["registry:dam"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://github.com/EricZimmerman/RegistryPlugins"
reference: "RegistryPlugins"
image: "/assets/images/social/caarea.png"
---

Comprueba la rama DAM del conjunto de control activo y las variantes sin State en sistemas antiguos. Si la misma ruta aparece en BAM, compara SID y hora antes de contabilizar dos ejecuciones.
