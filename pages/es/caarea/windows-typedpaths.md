---
samples: []
layout: "caarea-source"
lang: "es"
ref: "ca-windows-typedpaths"
permalink: "/es/artifacts/caarea/windows-typedpaths/"
title: "TypedPaths"
description: "Una ruta UNC escrita en el Explorador te da un servidor y un recurso que contrastar."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "NTUSER.DAT · Explorer\\TypedPaths"
artifacts: ["registry:typedpaths"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/security/threat-protection/auditing/event-5145"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

Una ruta UNC escrita en el Explorador te da un servidor y un recurso que contrastar. Comprueba los eventos del servidor para saber si llegó a concederse acceso y bajo qué cuenta.
