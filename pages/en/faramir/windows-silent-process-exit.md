---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-silent-process-exit"
permalink: "/en/artifacts/faramir/windows-silent-process-exit/"
title: "Silent Process Exit monitor"
description: "The subkey names the watched image and the value names the monitor. Their paths may look unrelated."
system: "Windows"
source_path: "SilentProcessExit · MonitorProcess"
technique: "silent_process_exit_monitor"
action: "get-silent-process-exit"
artifacts: ["windows:persistence:silent_process_exit_monitor"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1810"
external: "https://learn.microsoft.com/en-us/windows-hardware/drivers/debugger/registry-entries-for-silent-process-exit"
reference: "Microsoft · Silent process exit"
related: [{"name": "IFEO debugger per image", "slug": "windows-image-file-execution-options"}, {"name": "AeDebug after a crash", "slug": "windows-aedebug"}, {"name": "WER application hangs", "slug": "windows-wer-fault-hangs"}, {"name": "Managed .NET debugger", "slug": "windows-dot-net-debugger"}]
image: "/assets/images/social/faramir.png"
---

The subkey names the watched image and the value names the monitor. Their paths may look unrelated.

## What to check next

Verify monitoring status for that image and place termination records before any observed monitor launch.
