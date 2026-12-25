---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-chm-helper-dll"
permalink: "/en/artifacts/faramir/windows-chm-helper-dll/"
title: "HTML Help Author location"
description: "Location identifies a directory in a particular profile. Resolve the path before identifying the help components it contained."
system: "Windows"
source_path: "HKCU · Software\\Microsoft\\HtmlHelp Author · Location"
technique: "chmhelperdll"
action: "get-chm-helper-dll"
artifacts: ["windows:persistence:chmhelperdll"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1429"
external: "https://learn.microsoft.com/en-us/sysinternals/downloads/autoruns"
reference: "Microsoft Sysinternals · Autoruns"
related: [{"name": "HTML Help COM class", "slug": "windows-hh-ctrl-hijacking"}, {"name": "Per-user COM registration", "slug": "windows-com-hijacking"}, {"name": "COM TreatAs relationships", "slug": "windows-com-treat-as"}]
image: "/assets/images/social/faramir.png"
---

Location identifies a directory in a particular profile. Resolve the path before identifying the help components it contained.

## What to check next

Compare directory contents across volume snapshots and check which documentation tools the user had installed.
