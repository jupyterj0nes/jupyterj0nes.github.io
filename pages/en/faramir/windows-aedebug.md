---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-aedebug"
permalink: "/en/artifacts/faramir/windows-aedebug/"
title: "AeDebug after a crash"
description: "A 32-bit debugger can coexist with a 64-bit one. Retain the registry view before counting distinct changes."
system: "Windows"
source_path: "Software\\Microsoft\\Windows NT\\CurrentVersion\\AeDebug"
technique: "aedebug_custom_debugger"
action: "get-aedebug"
artifacts: ["windows:persistence:aedebug_custom_debugger"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1303"
external: "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/enabling-postmortem-debugging"
reference: "Microsoft · Postmortem debugging"
related: [{"name": "IFEO debugger per image", "slug": "windows-image-file-execution-options"}, {"name": "WER application hangs", "slug": "windows-wer-fault-hangs"}, {"name": "Silent Process Exit monitor", "slug": "windows-silent-process-exit"}, {"name": "Managed .NET debugger", "slug": "windows-dot-net-debugger"}]
image: "/assets/images/social/faramir.png"
---

A 32-bit debugger can coexist with a 64-bit one. Retain the registry view before counting distinct changes.

## What to check next

Match the application’s architecture and crash report to a diagnostic process created at the relevant time.
