---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-cor-profiler"
permalink: "/en/artifacts/faramir/windows-cor-profiler/"
title: "CLR profiling configuration"
description: "Monitoring products often install profilers. Retain the identifier, library path and scope of the environment variables."
system: "Windows"
source_path: "Environment · COR_PROFILER / CORECLR_PROFILER"
technique: "_net_cor_profiler"
action: "get-cor-profiler"
artifacts: ["windows:persistence:_net_cor_profiler"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L264"
external: "https://learn.microsoft.com/en-us/dotnet/framework/unmanaged-api/profiling/setting-up-a-profiling-environment"
reference: "Microsoft · Profiling"
related: [{"name": "Managed .NET debugger", "slug": "windows-dot-net-debugger"}]
image: "/assets/images/social/faramir.png"
---

Monitoring products often install profilers. Retain the identifier, library path and scope of the environment variables.

## What to check next

Check the installed APM agent against libraries observed in the managed process during collection.
