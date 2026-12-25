---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-com-treat-as"
permalink: "/en/artifacts/faramir/windows-com-treat-as/"
title: "COM TreatAs relationships"
description: "The value here is usually another CLSID. Record the source and destination identifiers before resolving the COM server."
system: "Windows"
source_path: "Software\\Classes\\CLSID · TreatAs"
technique: "com_treatas_redirect"
action: "get-com-treat-as"
artifacts: ["windows:persistence:com_treatas_redirect"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L276"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "HTML Help Author location", "slug": "windows-chm-helper-dll"}, {"name": "HTML Help COM class", "slug": "windows-hh-ctrl-hijacking"}, {"name": "Per-user COM registration", "slug": "windows-com-hijacking"}]
image: "/assets/images/social/faramir.png"
---

The value here is usually another CLSID. Record the source and destination identifiers before resolving the COM server.

## What to check next

If the destination is missing, check which hives and registry views were collected. The last step may remain unresolved.
