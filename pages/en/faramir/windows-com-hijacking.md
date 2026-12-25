---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-com-hijacking"
permalink: "/en/artifacts/faramir/windows-com-hijacking/"
title: "Per-user COM registration"
description: "A CLSID can resolve to different paths in the machine and user hives. Preserve both views and the client architecture."
system: "Windows"
source_path: "UsrClass.dat · CLSID · InprocServer32 / LocalServer32"
technique: "com_object_hijacking"
action: "get-com-hijacking"
artifacts: ["windows:persistence:com_object_hijacking"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1838"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "HTML Help Author location", "slug": "windows-chm-helper-dll"}, {"name": "HTML Help COM class", "slug": "windows-hh-ctrl-hijacking"}, {"name": "COM TreatAs relationships", "slug": "windows-com-treat-as"}, {"name": "Shell service objects", "slug": "windows-shell-service-object-delay-load"}]
image: "/assets/images/social/faramir.png"
---

A CLSID can resolve to different paths in the machine and user hives. Preserve both views and the client architecture.

## What to check next

For an in-process server check DLL loads. For an out-of-process server inspect process creation records.
