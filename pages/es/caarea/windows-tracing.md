---
samples: ["registry:tracing"]
layout: "caarea-source"
lang: "es"
ref: "ca-windows-tracing"
permalink: "/es/artifacts/caarea/windows-tracing/"
title: "Tracing · RASAPI32"
description: "El nombre de la subclave suele conservar el del ejecutable."
system: "Windows"
guide: "windows-registry-user-traces"
guide_ref: "windows-registry-user-traces"
source_path: "SOFTWARE · Microsoft\\Tracing\\*_RASAPI32"
artifacts: ["registry:tracing"]
parser: "https://github.com/jupyterj0nes/caarea/blob/3fc5724d4922bde3fb68ce866e144653b2c2a3fd/src/parsers/registry.rs"
external: "https://learn.microsoft.com/en-us/windows/win32/sysinfo/registry-hives"
reference: "Microsoft Learn"
image: "/assets/images/social/caarea.png"
---

El nombre de la subclave suele conservar el del ejecutable. Busca la imagen completa en los eventos de proceso. Para asociar tráfico saliente revisa conexiones o SRUM, especialmente si varias rutas comparten nombre.
