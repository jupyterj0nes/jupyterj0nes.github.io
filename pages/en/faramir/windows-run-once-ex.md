---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-run-once-ex"
permalink: "/en/artifacts/faramir/windows-run-once-ex/"
title: "RunOnceEx sections"
description: "A single installation can leave several sections with numbered values. Keep the section and value name together when grouping entries."
system: "Windows"
source_path: "Software\\Microsoft\\Windows\\CurrentVersion\\RunOnceEx · Depend"
technique: "registry_runonceex_key"
action: "get-run-once-ex"
artifacts: ["windows:persistence:registry_runonceex_key"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1194"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "Registry Run keys", "slug": "windows-run"}, {"name": "RunOnce and installers", "slug": "windows-run-once"}, {"name": "Direct values in RunEx", "slug": "windows-run-ex"}, {"name": "Explorer policy Run entries", "slug": "windows-policies-run"}]
image: "/assets/images/social/faramir.png"
---

A single installation can leave several sections with numbered values. Keep the section and value name together when grouping entries.

## What to check next

For a DLL reference, compare loaded modules with the installation package. A process-name search alone misses that part of the evidence.
