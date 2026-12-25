---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-run-ex"
permalink: "/en/artifacts/faramir/windows-run-ex/"
title: "Direct values in RunEx"
description: "Faramir reads string values on this key itself. Searching only for a path ending in Run will miss this separate location."
system: "Windows"
source_path: "Software\\Microsoft\\Windows\\CurrentVersion\\RunEx"
technique: "registry_runex_key"
action: "get-run-ex"
artifacts: ["windows:persistence:registry_runex_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1189"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Registry Run keys", "slug": "windows-run"}, {"name": "RunOnce and installers", "slug": "windows-run-once"}, {"name": "RunOnceEx sections", "slug": "windows-run-once-ex"}, {"name": "Explorer policy Run entries", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
---

Faramir reads string values on this key itself. Searching only for a path ending in Run will miss this separate location.

## What to check next

Keep the registry view with the finding. Check the host’s legacy software inventory before attributing an execution.
