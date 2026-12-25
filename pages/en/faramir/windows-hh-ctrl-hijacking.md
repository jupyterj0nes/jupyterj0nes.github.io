---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-hh-ctrl-hijacking"
permalink: "/en/artifacts/faramir/windows-hh-ctrl-hijacking/"
title: "HTML Help COM class"
description: "Use the class identifier to compare the per-user and machine registrations. Retain the source hive for each path."
system: "Windows"
source_path: "Classes\\CLSID · {52A2AAAE-085D-4187-97EA-8C30DB990436} · InprocServer32"
technique: "hijacking_of_hhctrl_ocx"
action: "get-hh-ctrl-hijacking"
artifacts: ["windows:persistence:hijacking_of_hhctrl_ocx"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1634"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "HTML Help Author location", "slug": "windows-chm-helper-dll"}, {"name": "Per-user COM registration", "slug": "windows-com-hijacking"}, {"name": "COM TreatAs relationships", "slug": "windows-com-treat-as"}]
image: "/assets/images/social/faramir.png"
---

Use the class identifier to compare the per-user and machine registrations. Retain the source hive for each path.

## What to check next

Check architecture and the help component’s signature. A module-load record can tie the file to a particular application.
