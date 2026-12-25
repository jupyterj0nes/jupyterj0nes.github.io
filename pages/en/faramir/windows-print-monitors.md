---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-print-monitors"
permalink: "/en/artifacts/faramir/windows-print-monitors/"
title: "Print monitors"
description: "A vendor can ship one monitor with several printer models. Group by library and version as well as by monitor name."
system: "Windows"
source_path: "SYSTEM · Control\\Print\\Monitors · Driver"
technique: "print_monitor_dll"
action: "get-print-monitors"
artifacts: ["windows:persistence:print_monitor_dll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1881"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Print processors", "slug": "windows-print-processors"}]
image: "/assets/images/social/faramir.png"
---

A vendor can ship one monitor with several printer models. Group by library and version as well as by monitor name.

## What to check next

Compare driver installation records with PrintService logs and spooler module loads.
