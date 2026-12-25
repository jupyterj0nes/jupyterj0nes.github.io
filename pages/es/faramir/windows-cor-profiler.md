---
layout: "faramir-source"
lang: "es"
ref: "fa-windows-cor-profiler"
permalink: "/es/artifacts/faramir/windows-cor-profiler/"
title: "Perfiladores del CLR"
description: "Las plataformas de observabilidad suelen instalar un perfilador. Conserva el identificador y la ruta junto al ámbito de las variables de entorno."
system: "Windows"
source_path: "Environment · COR_PROFILER / CORECLR_PROFILER"
technique: "_net_cor_profiler"
action: "get-cor-profiler"
artifacts: ["windows:persistence:_net_cor_profiler"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L264"
external: "https://learn.microsoft.com/en-us/dotnet/framework/unmanaged-api/profiling/setting-up-a-profiling-environment"
reference: "Microsoft · Profiling"
related: [{"name": "Depurador administrado de .NET", "slug": "windows-dot-net-debugger"}]
image: "/assets/images/social/faramir.png"
---

Las plataformas de observabilidad suelen instalar un perfilador. Conserva el identificador y la ruta junto al ámbito de las variables de entorno.

## Qué contrastar

Verifica el agente APM instalado y las bibliotecas presentes en el proceso administrado durante la captura.
