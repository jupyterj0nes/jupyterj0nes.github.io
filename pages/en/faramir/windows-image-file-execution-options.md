---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-image-file-execution-options"
permalink: "/en/artifacts/faramir/windows-image-file-execution-options/"
title: "IFEO debugger per image"
description: "The subkey names the application under observation. The value can name a second executable. Keep those two identities distinct in the case notes."
system: "Windows"
source_path: "Image File Execution Options · Debugger"
technique: "image_file_execution_options"
action: "get-image-file-execution-options"
artifacts: ["windows:persistence:image_file_execution_options"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1227"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "AeDebug after a crash", "slug": "windows-aedebug"}, {"name": "WER application hangs", "slug": "windows-wer-fault-hangs"}, {"name": "Silent Process Exit monitor", "slug": "windows-silent-process-exit"}, {"name": "Managed .NET debugger", "slug": "windows-dot-net-debugger"}]
image: "/assets/images/social/faramir.png"
---

The subkey names the application under observation. The value can name a second executable. Keep those two identities distinct in the case notes.

## What to check next

Check whether the machine is a developer workstation and look for the debugger’s full command line in process logs.
