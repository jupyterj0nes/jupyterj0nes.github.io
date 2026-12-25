---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-shell-extensions"
permalink: "/en/artifacts/faramir/windows-shell-extensions/"
title: "Explorer extensions and BHOs"
description: "This category groups components with different roles. Use the source subkey to distinguish a browser helper from a shell extension."
system: "Windows"
source_path: "Explorer · Browser Helper Objects / Shell Extensions"
technique: "shell_extension___bho"
action: "get-shell-extensions"
artifacts: ["windows:persistence:shell_extension___bho"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/extra.rs#L577"
external: "https://learn.microsoft.com/en-us/windows/win32/com/clsid-key-hklm"
reference: "Microsoft · COM"
related: [{"name": "Shell service objects", "slug": "windows-shell-service-object-delay-load"}, {"name": "Per-user COM registration", "slug": "windows-com-hijacking"}]
image: "/assets/images/social/faramir.png"
---

This category groups components with different roles. Use the source subkey to distinguish a browser helper from a shell extension.

## What to check next

Resolve the class and establish which application could load it on that operating system build.
