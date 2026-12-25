---
layout: "faramir-source"
lang: "en"
ref: "fa-windows-app-paths"
permalink: "/en/artifacts/faramir/windows-app-paths/"
title: "Name resolution in App Paths"
description: "The short name on a subkey may match several copies on disk. The registered path distinguishes those copies."
system: "Windows"
source_path: "Software\\Microsoft\\Windows\\CurrentVersion\\App Paths"
technique: "app_paths"
action: "get-app-paths"
artifacts: ["windows:persistence:app_paths"]
search_ids: ""
parser: "https://github.com/jupyterj0nes/faramir/blob/000517a2c994f1be9ddb1c1a1bf7adbc355102db/src/windows/techniques.rs#L1364"
external: "https://learn.microsoft.com/en-us/windows/win32/shell/app-registration"
reference: "Microsoft · Application registration"
related: [{"name": "File associations", "slug": "windows-file-associations"}, {"name": "Startup folder redirection", "slug": "windows-startup-folder-redirect"}, {"name": "Startup folder files", "slug": "windows-startup-programs"}]
image: "/assets/images/social/faramir.png"
---

The short name on a subkey may match several copies on disk. The registered path distinguishes those copies.

## What to check next

Use the full image path from a process creation event. A matching basename still leaves the identity unresolved.
