---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-wer-fault-hangs"
permalink: "/en/artifacts/faramir/windows-wer-fault-hangs/"
title: "WER application hangs"
description: "An unresponsive application and a crashing one leave different records. This entry comes from the Hangs branch."
system: "Windows"
source_path: "Windows Error Reporting\\Hangs · Debugger"
technique: "windows_error_reporting_debugger"
action: "get-wer-fault-hangs"
artifacts: ["windows:persistence:windows_error_reporting_debugger"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1308"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "IFEO debugger per image", "slug": "windows-image-file-execution-options"}, {"name": "AeDebug after a crash", "slug": "windows-aedebug"}, {"name": "Silent Process Exit monitor", "slug": "windows-silent-process-exit"}, {"name": "Managed .NET debugger", "slug": "windows-dot-net-debugger"}]
image: "/assets/images/social/faramir.png"
---

An unresponsive application and a crashing one leave different records. This entry comes from the Hangs branch.

## What to check next

Find the hang report, its identifier and any diagnostic process in the same interval.
