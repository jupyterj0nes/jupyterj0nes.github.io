---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-disk-cleanup-handlers"
permalink: "/en/artifacts/faramir/windows-disk-cleanup-handlers/"
title: "Disk Cleanup handlers"
description: "Distinguish a class identifier from actions associated with the beginning or end of cleanup. All three can share a category."
system: "Windows"
source_path: "Explorer\\VolumeCaches · CLSID / PreCleanupString / PostCleanupString"
technique: "disk_cleanup_handler"
action: "get-disk-cleanup-handlers"
artifacts: ["windows:persistence:disk_cleanup_handler"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/rest.rs#L241"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Shell service objects", "slug": "windows-shell-service-object-delay-load"}]
image: "/assets/images/social/faramir.png"
---

Distinguish a class identifier from actions associated with the beginning or end of cleanup. All three can share a category.

## What to check next

Compare maintenance records with observed processes and retain the path for each component.
