---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-dot-net-debugger"
permalink: "/en/artifacts/faramir/windows-dot-net-debugger/"
title: "Managed .NET debugger"
description: "A development workstation may register a managed debugger alongside AeDebug. Keep the two settings separate."
system: "Windows"
source_path: "Microsoft\\.NETFramework · DbgManagedDebugger"
technique: "dotnet_managed_debugger"
action: "get-dot-net-debugger"
artifacts: ["windows:persistence:dotnet_managed_debugger"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/more.rs#L318"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "IFEO debugger per image", "slug": "windows-image-file-execution-options"}, {"name": "AeDebug after a crash", "slug": "windows-aedebug"}, {"name": "WER application hangs", "slug": "windows-wer-fault-hangs"}, {"name": "Silent Process Exit monitor", "slug": "windows-silent-process-exit"}]
image: "/assets/images/social/faramir.png"
---

A development workstation may register a managed debugger alongside AeDebug. Keep the two settings separate.

## What to check next

Check the installed development tools and look for a CLR error in the same interval.
