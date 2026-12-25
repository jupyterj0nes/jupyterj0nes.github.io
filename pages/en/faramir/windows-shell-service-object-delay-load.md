---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-shell-service-object-delay-load"
permalink: "/en/artifacts/faramir/windows-shell-service-object-delay-load/"
title: "Shell service objects"
description: "A row often gives a class identifier. The backing file can be registered elsewhere in the registry."
system: "Windows"
source_path: "CurrentVersion\\ShellServiceObjectDelayLoad"
technique: "shellserviceobjectdelayload"
action: "get-shell-service-object-delay-load"
artifacts: ["windows:persistence:shellserviceobjectdelayload"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L94"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Explorer extensions and BHOs", "slug": "windows-shell-extensions"}, {"name": "Per-user COM registration", "slug": "windows-com-hijacking"}, {"name": "Disk Cleanup handlers", "slug": "windows-disk-cleanup-handlers"}]
image: "/assets/images/social/faramir.png"
---

A row often gives a class identifier. The backing file can be registered elsewhere in the registry.

## What to check next

Resolve the CLSID in the applicable view and compare the resulting server with Explorer’s module loads.
